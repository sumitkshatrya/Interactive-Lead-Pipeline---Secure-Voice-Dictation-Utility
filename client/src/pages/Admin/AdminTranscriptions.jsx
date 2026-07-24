import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../state/AuthContext.jsx';
import { createApi } from '../../lib/api.js';

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
}

export default function AdminTranscriptions() {
  const { token } = useAuth();
  const [transcriptions, setTranscriptions] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);

  const api = useCallback(() => createApi(token), [token]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api().get(`/api/admin/transcriptions?page=${page}&limit=20`);
        setTranscriptions(data.transcriptions);
        setPagination(data.pagination);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load transcriptions');
      } finally {
        setLoading(false);
      }
    })();
  }, [api, page]);

  return (
    <div>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Transcriptions</h1>
        <p className="mt-1 text-sm text-slate-600">All voice note transcriptions across the system.</p>
      </div>

      {error && (
        <div role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
          Loading transcriptions…
        </div>
      ) : (
        <>
          {transcriptions.length > 0 ? (
            <div className="mt-4 space-y-3">
              {transcriptions.map((note) => (
                <div key={note._id} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                  <div className="flex items-start justify-between">
                    <div className="min-w-0 flex-1">
                      <p className="whitespace-pre-wrap text-sm leading-6 text-slate-800">{note.transcript}</p>
                      <div className="mt-2 flex items-center gap-3 text-xs text-slate-400">
                        <span>{note.originalFileName || 'audio file'}</span>
                        <span>•</span>
                        <span>by {note.userId?.username || 'Anonymous'}</span>
                        <span>•</span>
                        <span>{formatDate(note.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-4 rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              No transcriptions yet.
            </div>
          )}

          {pagination && pagination.pages > 1 && (
            <div className="mt-4 flex items-center justify-between text-sm">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-xl border border-slate-200 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Previous
              </button>
              <span className="text-slate-500">
                Page {pagination.page} of {pagination.pages}
              </span>
              <button
                disabled={page >= pagination.pages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-xl border border-slate-200 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

