import SectionTitle from './SectionTitle.jsx';

const industries = [
  { name: 'Packaging Manufacturers', desc: 'Turn RFQs into structured leads quickly.' },
  { name: 'Brand & Retail Teams', desc: 'Capture detailed requirements without extra emails.' },
  { name: 'Logistics & Supply', desc: 'Document packaging specs for smoother operations.' },
  { name: 'Procurement Partners', desc: 'Create consistent compliance and quantity intake.' }
];

export default function Industries() {
  return (
    <section id="industries" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-4">
          <SectionTitle
            eyebrow="Industries"
            title="Built for B2B teams across packaging ecosystems"
            desc="From manufacturing to procurement — keep every requirement organized."
          />
        </div>
        <div className="lg:col-span-8">
          <div className="grid gap-4 sm:grid-cols-2">
            {industries.map((i) => (
              <div key={i.name} className="rounded-3xl border border-slate-100 bg-white p-6 shadow-soft">
                <div className="text-base font-semibold text-slate-950">{i.name}</div>
                <div className="mt-2 text-sm leading-relaxed text-slate-600">{i.desc}</div>
                <div className="mt-5 h-1.5 w-14 rounded-full bg-gradient-to-r from-brand-500 to-indigo-500" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

