import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Contact() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  return (
    <section id="contact" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <div className="max-w-xl">
            <div className="text-sm font-semibold text-brand-700">Contact</div>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Ready to streamline your packaging lead flow?</h2>
            <p className="mt-3 text-lg leading-relaxed text-slate-600">
              Start the premium lead intake form and get your structured lead record immediately.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {['Premium UX', 'Secure Workflow', 'Deepgram Transcripts'].map((x) => (
                <div key={x} className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm">
                  {x}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-soft sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-sm font-semibold text-slate-500">Next step</div>
                <div className="mt-1 text-lg font-semibold text-slate-950">Generate a lead in under 5 minutes</div>
                <div className="mt-2 text-sm text-slate-600">You’ll be redirected to the multi-step intake form.</div>
              </div>
              <div className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-soft">B2B Ready</div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm text-slate-600">
                Includes compliance checklist + packaging details.
              </div>
              <button
                disabled={loading}
                onClick={() => {
                  setLoading(true);
                  setTimeout(() => {
                    navigate('/lead');
                  }, 250);
                }}
                className="rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-soft transition hover:bg-slate-800 disabled:opacity-60"
              >
                {loading ? 'Redirecting...' : 'Start Lead Intake'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
