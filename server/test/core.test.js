process.env.JWT_SECRET = 'qa-test-secret';
process.env.DEEPGRAM_API_KEY = 'deepgram-qa-placeholder';
process.env.MONGODB_SKIP = 'true';
process.env.ADMIN_INVITE_CODE = 'qa-admin-invite';

const test = require('node:test');
const assert = require('node:assert/strict');
const Lead = require('../src/models/Lead');
const User = require('../src/models/User');
const VoiceNote = require('../src/models/VoiceNote');
const { login, signup } = require('../src/controllers/authController');
const { getNotes, deleteNote } = require('../src/controllers/notesController');
const { getTranscript } = require('../src/services/deepgramService');

function response() {
  return {
    statusCode: 200,
    body: undefined,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; }
  };
}

async function invoke(handler, req) {
  const res = response();
  await handler(req, res, (error) => { throw error; });
  return res;
}

test('hardcoded administrator login returns an admin JWT', async () => {
  const res = await invoke(login, { body: { username: 'admin', password: 'Admin@123' } });
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.user.role, 'admin');
  assert.ok(res.body.token);
});

test('malformed credentials are rejected as a client error', async () => {
  await assert.rejects(() => invoke(login, { body: { username: 123, password: true } }), { statusCode: 400 });
});

test('signup creates a standard user and protects admin signup with an invite', async () => {
  const originalFindOne = User.findOne;
  const originalCreate = User.create;
  User.findOne = async () => null;
  User.create = async (values) => ({ _id: { toString: () => 'user-1' }, ...values });
  try {
    const userRes = await invoke(signup, { body: { username: 'newuser', password: 'StrongPass1!', requestedRole: 'user' } });
    assert.equal(userRes.statusCode, 201);
    assert.equal(userRes.body.user.role, 'user');
    const adminRes = await invoke(signup, { body: { username: 'newadmin', password: 'StrongPass1!', requestedRole: 'admin', adminInviteCode: 'wrong' } });
    assert.equal(adminRes.statusCode, 403);
  } finally {
    User.findOne = originalFindOne;
    User.create = originalCreate;
  }
});

test('voice notes are scoped to users while admins can see all notes', async () => {
  const originalFind = VoiceNote.find;
  VoiceNote.find = (filter) => ({ sort: () => ({ limit: async () => [{ _id: 'note-1', filter }] }) });
  try {
    const userRes = await invoke(getNotes, { user: { sub: 'user-1', role: 'user' } });
    assert.deepEqual(userRes.body.notes[0].filter, { userId: 'user-1' });
    const adminRes = await invoke(getNotes, { user: { sub: 'admin', role: 'admin' } });
    assert.deepEqual(adminRes.body.notes[0].filter, {});
  } finally { VoiceNote.find = originalFind; }
});

test('invalid note identifiers are rejected before a database query', async () => {
  const res = await invoke(deleteNote, { params: { id: 'not-a-mongo-id' }, user: { sub: 'user-1', role: 'user' } });
  assert.equal(res.statusCode, 400);
});

test('lead schema rejects invalid email and non-positive quantity', () => {
  const lead = new Lead({ companyName: 'Acme', email: 'bad-email', phone: '1234567', industry: 'Retail', packagingType: 'Carton', estimatedQuantity: 0, complianceChecklist: [{ id: 'fda', label: 'FDA', checked: true }] });
  const error = lead.validateSync();
  assert.ok(error.errors.email);
  assert.ok(error.errors.estimatedQuantity);
});

test('Deepgram responses produce a trimmed transcript across SDK response shapes', () => {
  const payload = { results: { channels: [{ alternatives: [{ transcript: '  Follow up with Acme.  ' }] }] } };
  assert.equal(getTranscript(payload), 'Follow up with Acme.');
  assert.equal(getTranscript({ result: payload }), 'Follow up with Acme.');
  assert.equal(getTranscript({ results: { channels: [] } }), '');
});
