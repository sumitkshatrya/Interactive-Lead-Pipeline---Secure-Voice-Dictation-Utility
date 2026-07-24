import SectionTitle from './SectionTitle.jsx';

const items = [
  { t: 'Rate Limiting', d: 'Protects transcription and lead endpoints from abuse.' },
  { t: 'Helmet Security Headers', d: 'Hardened HTTP responses with modern security defaults.' },
  { t: 'JWT Authentication', d: 'Protected dashboard routes with secure session tokens.' },
  { t: 'Request Validation', d: 'Validate inputs before writing to MongoDB.' }
];

export default function Compliance() {
  return (
    <section id="compliance" className="bg-slate-950 text-white">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="Compliance & Security"
          title="Security that supports production workflows"
          desc="Designed to keep data protected while keeping the UI fast and responsive."
        />

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {items.map((x) => (
            <div key={x.t} className="rounded-3xl border border-white/10 bg-white/5 p-7">
              <div className="text-lg font-semibold">{x.t}</div>
              <div className="mt-2 text-sm leading-relaxed text-white/75">{x.d}</div>
              <div className="mt-5 h-1.5 w-16 rounded-full bg-gradient-to-r from-brand-500 to-indigo-500" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

