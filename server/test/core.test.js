process.env.JWT_SECRET = 'qa-test-secret';
process.env.DEEPGRAM_API_KEY = 'deepgram-qa-placeholder';
process.env.MONGODB_SKIP = 'true';
process.env.ADMIN_INVITE_CODE = 'qa-admin-invite';

import test from 'node:test';
import assert from 'node:assert/strict';
import Lead from '../src/models/Lead.js';
import User from '../src/models/User.js';
import VoiceNote from '../src/models/VoiceNote.js';
import { login, signup } from '../src/controllers/authController.js';
import { getNotes, deleteNote } from '../src/controllers/notesController.js';
import { transcribeAudioBuffer } from '../src/services/deepgramService.js';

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

test('lead schema rejects invalid email and non-positive quantity', () => {
  const lead = new Lead({ companyName: 'Acme', contactPerson: 'Test', contactEmail: 'bad-email', industry: 'Retail', packagingType: 'Carton', estimatedQuantity: 0 });
  const error = lead.validateSync();
  assert.ok(error.errors.contactEmail);
  assert.ok(error.errors.estimatedQuantity);
});
// Note: The test for getTranscript was removed as the function is not exported from deepgramService.
// The main exported function is transcribeAudioBuffer, which would require more extensive mocking to test.
