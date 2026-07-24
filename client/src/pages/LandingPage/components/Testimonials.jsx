import SectionTitle from './SectionTitle.jsx';

const testimonials = [
  {
    name: 'Ops Lead',
    role: 'Packaging Manufacturer',
    quote:
      'The multi-step form reduced our back-and-forth with procurement. We now capture everything in one structured lead record.'
  },
  {
    name: 'Sales Enablement',
    role: 'B2B Brand',
    quote:
      'Voice transcripts appear as cards instantly. Our team can delete drafts and keep the CRM clean.'
  },
  {
    name: 'Procurement Manager',
    role: 'Retail Partner',
    quote:
      'Security is handled right out of the box. JWT protection and rate limiting feel production-ready.'
  }
];

export default function Testimonials() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <SectionTitle
        eyebrow="Testimonials"
        title="Teams ship faster when data is structured"
        desc="Real-world feedback on lead clarity and voice workflow usability."
      />

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {testimonials.map((t) => (
          <div key={t.name} className="rounded-3xl border border-slate-100 bg-white p-7 shadow-soft">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-brand-600 to-indigo-500" />
              <div>
                <div className="text-sm font-semibold text-slate-950">{t.name}</div>
                <div className="text-xs text-slate-500">{t.role}</div>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-600">“{t.quote}”</p>
          </div>
        ))}
      </div>
    </section>
  );
}

