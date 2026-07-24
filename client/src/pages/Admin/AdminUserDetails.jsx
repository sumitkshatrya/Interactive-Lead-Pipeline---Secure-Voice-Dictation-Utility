import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../../state/AuthContext.jsx';
import { createApi } from '../../lib/api.js';

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
}

export default function AdminUserDetails() {
  const { id } = useParams();
  const { token } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const api = useCallback(() => createApi(token), [token]);

  useEffect(() => {
    if (!id) return;
    (async () => {
      setLoading(true);
      setError('');
      try {
        const { data: result } = await api().get(`/api/admin/users/${id}`);
        setData(result);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load user details');
      } finally {
        setLoading(false);
      }
    })();
  }, [api, id]);

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
        Loading user details…
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <div role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
        <Link to="/admin/users" className="mt-4 inline-block text-sm font-semibold text-brand-700 hover:text-brand-800">
          ← Back to users
        </Link>
      </div>
    );
  }

  return (
    <div>
      <Link to="/admin/users" className="text-sm font-semibold text-brand-700 hover:text-brand-800">
        ← Back to users
      </Link>

      <div className="mt-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-100 text-xl font-bold text-brand-700">
              {data?.user?.username?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-xl font-semibold text-slate-900">{data?.user?.username}</h1>
              <span className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                data?.user?.role === 'admin'
                  ? 'bg-brand-100 text-brand-700'
                  : 'bg-slate-100 text-slate-600'
              }`}>
                {data?.user?.role}
              </span>
            </div>
          </div>
          <p className="mt-4 text-sm text-slate-500">Joined: {formatDate(data?.user?.createdAt)}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section>
          <h2 className="text-lg font-semibold text-slate-900">Leads ({data?.leads?.length || 0})</h2>
          {data?.leads?.length > 0 ? (
            <div className="mt-3 space-y-2">
              {data.leads.map((lead) => (
                <div key={lead._id} className="rounded-xl border border-slate-100 bg-white p-4">
                  <div className="text-sm font-semibold text-slate-900">{lead.companyName}</div>
                  <div className="text-xs text-slate-500">{lead.industry} • {lead.packagingType}</div>
                  <div className="mt-1 text-xs text-slate-400">{formatDate(lead.createdAt)}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-3 rounded-xl border border-dashed border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
              No leads from this user.
            </div>
          )}
        </section>

        <section>
          <h2 className="text-lg font-semibold text-slate-900">Transcriptions ({data?.transcriptions?.length || 0})</h2>
          {data?.transcriptions?.length > 0 ? (
            <div className="mt-3 space-y-2">
              {data.transcriptions.map((note) => (
                <div key={note._id} className="rounded-xl border border-slate-100 bg-white p-4">
                  <div className="truncate text-sm font-medium text-slate-900">{note.transcript}</div>
                  <div className="mt-1 text-xs text-slate-400">{formatDate(note.createdAt)}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-3 rounded-xl border border-dashed border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
              No transcriptions from this user.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

