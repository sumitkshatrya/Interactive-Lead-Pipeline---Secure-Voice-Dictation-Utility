import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

export default function Hero() {
  const navigate = useNavigate();

  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 left-1/2 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-brand-500/15 blur-3xl" />
        <div className="absolute top-40 -left-24 h-64 w-64 rounded-full bg-brand-600/10 blur-2xl" />
        <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-indigo-500/10 blur-2xl" />
      </div>

      <div className="mx-auto max-w-6xl px-4 pb-10 pt-10 sm:px-6 lg:px-8 lg:pb-16 lg:pt-14">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="flex flex-col gap-6"
            >
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-slate-200 bg-white/70 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm backdrop-blur">
                <span className="inline-block h-2 w-2 rounded-full bg-brand-600" />
                Trusted B2B packaging lead pipeline + secure voice dictation
              </div>

              <h1 className="text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
                Convert conversations into qualified leads — automatically.
              </h1>

              <p className="text-lg leading-relaxed text-slate-600">
                Capture packaging requirements in minutes, then transcribe voice notes with Deepgram for searchable, deletable record cards.
                Built with JWT security, rate limiting, and production-grade UX.
              </p>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <button
                  onClick={() => navigate('/lead')}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-soft transition hover:bg-slate-800"
                >
                  Start Lead Intake
                  <span aria-hidden>→</span>
                </button>
                <a
                  href="#services"
                  className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Explore Services
                </a>
              </div>

              <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[
                  { k: '5-min', v: 'Lead form' },
                  { k: 'Deepgram', v: 'Accurate dictation' },
                  { k: 'JWT', v: 'Protected dashboard' }
                ].map((item) => (
                  <div key={item.v} className="rounded-2xl border border-slate-100 bg-white/70 p-4 shadow-sm backdrop-blur">
                    <div className="text-sm font-bold text-slate-950">{item.k}</div>
                    <div className="text-xs text-slate-500">{item.v}</div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          <div className="lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="rounded-3xl border border-slate-100 bg-gradient-to-b from-white to-slate-50 p-4 shadow-soft"
            >
              <div className="rounded-2xl bg-slate-950 p-4 text-white">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-semibold">Live Pipeline Preview</div>
                  <div className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/90">Secure</div>
                </div>

                <div className="mt-4 grid gap-3">
                  {[
                    { title: 'Step 1', desc: 'Company + contact', status: 'complete' },
                    { title: 'Step 2', desc: 'Packaging type', status: 'complete' },
                    { title: 'Step 3', desc: 'Quantity estimate', status: 'active' },
                    { title: 'Step 4', desc: 'Compliance checklist', status: 'pending' }
                  ].map((s) => (
                    <div key={s.title} className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                      <div>
                        <div className="text-sm font-semibold">{s.title}</div>
                        <div className="text-xs text-white/70">{s.desc}</div>
                      </div>
                      <div
                        className={
                          s.status === 'complete'
                            ? 'rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-100'
                            : s.status === 'active'
                              ? 'rounded-full bg-brand-500/20 px-3 py-1 text-xs font-semibold text-brand-100'
                              : 'rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/70'
                        }
                      >
                        {s.status}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-100 bg-white p-4">
                  <div className="text-xs font-semibold text-slate-500">Voice Recording</div>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-emerald-500" />
                    <div className="text-sm font-semibold">Ready to capture notes</div>
                  </div>
                  <div className="mt-3 text-xs text-slate-500">Upload to Deepgram → save transcript cards</div>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-white p-4">
                  <div className="text-xs font-semibold text-slate-500">Dashboard</div>
                  <div className="mt-2 text-sm font-semibold">JWT protected</div>
                  <div className="mt-3 text-xs text-slate-500">Delete transcripts instantly</div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
