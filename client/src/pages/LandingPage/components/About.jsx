import SectionTitle from './SectionTitle.jsx';

export default function About() {
  return (
    <section id="about" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <SectionTitle
            eyebrow="Built for procurement teams"
            title="Lead intake that feels like a premium product"
            desc="Every step is designed to reduce back-and-forth and generate a structured lead record the moment your sales team needs it."
          />
        </div>
        <div className="lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              {
                h: 'Multi-step clarity',
                p: 'Capture packaging details, quantities, and compliance requirements in a single flow.'
              },
              {
                h: 'Fast follow-up',
                p: 'Leads are stored immediately in MongoDB for quick routing to the right owner.'
              },
              {
                h: 'Secure by default',
                p: 'JWT-protected dashboard with helmet, CORS, and rate limiting.'
              },
              {
                h: 'Actionable voice notes',
                p: 'Record audio with MediaRecorder, transcribe with Deepgram, and manage transcripts from a feed.'
              }
            ].map((c) => (
              <div key={c.h} className="rounded-3xl border border-slate-100 bg-white p-6 shadow-soft">
                <div className="text-base font-semibold text-slate-950">{c.h}</div>
                <div className="mt-2 text-sm leading-relaxed text-slate-600">{c.p}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
