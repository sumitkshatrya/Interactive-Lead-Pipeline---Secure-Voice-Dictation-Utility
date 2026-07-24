import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../state/AuthContext.jsx';
import { createApi } from '../../lib/api.js';

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
}

export default function AdminLeads() {
  const { token } = useAuth();
  const [leads, setLeads] = useState([]);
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
        const { data } = await api().get(`/api/admin/leads?page=${page}&limit=20`);
        setLeads(data.leads);
        setPagination(data.pagination);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load leads');
      } finally {
        setLoading(false);
      }
    })();
  }, [api, page]);

  return (
    <div>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Leads</h1>
        <p className="mt-1 text-sm text-slate-600">All submitted packaging leads.</p>
      </div>

      {error && (
        <div role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
          Loading leads…
        </div>
      ) : (
        <>
          {leads.length > 0 ? (
            <div className="mt-4 space-y-3">
              {leads.map((lead) => (
                <div key={lead._id} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-lg font-semibold text-slate-900">{lead.companyName}</div>
                      <div className="mt-1 text-sm text-slate-600">{lead.industry} • {lead.packagingType}</div>
                    </div>
                    <div className="text-right text-xs text-slate-400">{formatDate(lead.createdAt)}</div>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    <div>
                      <div className="text-xs font-semibold text-slate-500">Contact</div>
                      <div className="mt-0.5 text-sm text-slate-900">{lead.email}</div>
                      <div className="text-sm text-slate-600">{lead.phone}</div>
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-500">Quantity</div>
                      <div className="mt-0.5 text-sm font-semibold text-slate-900">{lead.estimatedQuantity?.toLocaleString()} units</div>
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-500">Submitted by</div>
                      <div className="mt-0.5 text-sm text-slate-900">{lead.submittedBy?.username || 'Anonymous'}</div>
                    </div>
                  </div>
                  {lead.complianceChecklist?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {lead.complianceChecklist.filter(c => c.checked).map((c) => (
                        <span key={c.id} className="rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
                          {c.label}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-4 rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              No leads submitted yet.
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

