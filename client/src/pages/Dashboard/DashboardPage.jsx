import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { createApi } from '../../lib/api.js';
import { useAuth } from '../../state/AuthContext.jsx';

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
}

export default function DashboardPage() {
  const { token, user, logout } = useAuth();
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [recording, setRecording] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const api = useCallback(() => createApi(token), [token]);
  const loadNotes = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api().get('/api/notes');
      setNotes(data.notes || []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load voice notes.');
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => { loadNotes(); }, [loadNotes]);
  useEffect(() => () => {
    recorderRef.current?.stream?.getTracks().forEach((track) => track.stop());
  }, []);

  const uploadRecording = async (blob) => {
    setUploading(true);
    setError('');
    try {
      const form = new FormData();
      const extension = blob.type.includes('mp4') ? 'mp4' : 'webm';
      form.append('audio', new File([blob], `voice-note-${Date.now()}.${extension}`, { type: blob.type || 'audio/webm' }));
      const { data } = await api().post('/api/transcribe', form);
      setNotes((current) => [data.note, ...current]);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Transcription failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const startRecording = async () => {
    setError('');
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setError('Your browser does not support microphone recording.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (event) => { if (event.data.size) chunksRef.current.push(event.data); };
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        uploadRecording(new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' }));
      };
      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      setError('Microphone access was denied. Allow access and try again.');
    }
  };

  const stopRecording = () => {
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
    setRecording(false);
  };

  const deleteNote = async (id) => {
    if (!window.confirm('Delete this transcript? This cannot be undone.')) return;
    try {
      await api().delete(`/api/notes/${id}`);
      setNotes((current) => current.filter((note) => note._id !== id));
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to delete this note.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto flex min-h-screen max-w-7xl">
        <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white p-6 md:flex md:flex-col">
          <Link to="/" className="text-lg font-semibold tracking-tight">PulsePack</Link>
          <p className="mt-1 text-xs font-medium text-slate-500">Secure voice workspace</p>
          <nav className="mt-10 space-y-2 text-sm font-semibold">
            <a href="#overview" className="block rounded-xl bg-brand-50 px-4 py-3 text-brand-700">Overview</a>
            <a href="#voice-notes" className="block rounded-xl px-4 py-3 text-slate-600 hover:bg-slate-50">Voice notes</a>
            <Link to="/lead" className="block rounded-xl px-4 py-3 text-slate-600 hover:bg-slate-50">New lead</Link>
          </nav>
          <button onClick={logout} className="mt-auto rounded-xl border border-slate-200 px-4 py-3 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50">Sign out</button>
        </aside>

        <main className="min-w-0 flex-1 p-4 sm:p-8">
          <header className="flex items-center justify-between md:hidden"><Link to="/" className="font-semibold">PulsePack</Link><button onClick={logout} className="text-sm font-semibold text-slate-600">Sign out</button></header>
          <section id="overview" className="mt-6 rounded-3xl bg-slate-900 p-6 text-white shadow-soft sm:p-8">
            <p className="text-sm font-semibold text-brand-200">Dashboard</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">Welcome, {user?.username || 'there'}.</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-300">Record a secure voice note and turn it into a searchable transcript in moments.</p>
          </section>

          <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div><h2 className="text-lg font-semibold">Voice dictation</h2><p className="mt-1 text-sm text-slate-600">Audio is transcribed with Deepgram Nova-3 and saved securely.</p></div>
              <button onClick={recording ? stopRecording : startRecording} disabled={uploading} className={`rounded-xl px-5 py-3 text-sm font-semibold shadow-soft transition disabled:opacity-60 ${recording ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-brand-600 text-white hover:bg-brand-700'}`}>
                {uploading ? 'Transcribing…' : recording ? '■ Stop recording' : '● Start recording'}
              </button>
            </div>
            {recording && <p className="mt-4 text-sm font-medium text-red-600">Recording in progress. Press stop when finished.</p>}
            {error && <div role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</div>}
          </section>

          <section id="voice-notes" className="mt-8"><div className="flex items-end justify-between"><div><h2 className="text-xl font-semibold tracking-tight">Voice notes</h2><p className="mt-1 text-sm text-slate-600">Your most recent transcripts.</p></div><button onClick={loadNotes} className="text-sm font-semibold text-brand-700 hover:text-brand-800">Refresh</button></div>
            <div className="mt-4 space-y-3">
              {loading && <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-500">Loading notes…</div>}
              {!loading && notes.length === 0 && <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">No voice notes yet. Record your first dictation above.</div>}
              <AnimatePresence>{notes.map((note) => <motion.article key={note._id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -12 }} className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-semibold text-slate-500">{formatDate(note.createdAt)}</p><p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-800">{note.transcript}</p><p className="mt-3 text-xs text-slate-400">{note.originalFileName}</p></div><button onClick={() => deleteNote(note._id)} className="shrink-0 text-sm font-semibold text-red-600 hover:text-red-700">Delete</button></div></motion.article>)}</AnimatePresence>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
