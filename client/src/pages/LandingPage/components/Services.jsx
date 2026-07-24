import SectionTitle from './SectionTitle.jsx';
import { Link } from 'react-router-dom';

const features = [
  {
    title: 'Lead Capture Pipeline',
    desc: 'A guided, multi-step form that outputs a structured lead record.'
  },
  {
    title: 'Secure Transcription',
    desc: 'Upload recorded audio to the backend for Deepgram transcription.'
  },
  {
    title: 'Voice Notes Feed',
    desc: 'Instant transcript cards with delete support and clean UI presentation.'
  },
  {
    title: 'B2B Compliance Checklist',
    desc: 'Ensure requirements are captured consistently for faster quotations.'
  }
];

export default function Services() {
  return (
    <section id="services" className="bg-gradient-to-b from-slate-50/60 to-white">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="Services"
          title="Everything you need to run a modern packaging lead workflow"
          desc="Designed for teams that move fast and still require security and structure."
        />

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {features.map((f, idx) => (
            <Link to="/#services" key={f.title} className="group relative block overflow-hidden rounded-3xl border border-slate-100 bg-white p-7 shadow-soft transition hover:border-slate-200 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100">
              <div className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-brand-500/10 blur-2xl transition group-hover:bg-brand-500/15" />
              <div className="relative">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-soft">
                    {idx + 1}
                  </div>
                  <h3 className="text-lg font-semibold text-slate-950">{f.title}</h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{f.desc}</p>
                <div className="mt-5 inline-flex items-center text-sm font-semibold text-brand-700">
                  Learn more <span aria-hidden>→</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
