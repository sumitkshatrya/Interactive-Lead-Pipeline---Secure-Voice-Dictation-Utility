import { useState } from 'react';
import SectionTitle from './SectionTitle.jsx';

const faqs = [
  {
    q: 'How are leads stored?',
    a: 'On submission, the backend saves the lead securely to MongoDB.'
  },
  {
    q: 'Is the dashboard protected?',
    a: 'Yes. After login, the app uses JWT. Dashboard routes require authentication.'
  },
  {
    q: 'How does voice transcription work?',
    a: 'The frontend records audio via MediaRecorder, uploads it to the backend, and the backend calls Deepgram to generate a transcript.'
  },
  {
    q: 'Can transcripts be deleted?',
    a: 'Yes. The dashboard provides delete actions for transcript cards.'
  }
];

export default function FAQ() {
  const [open, setOpen] = useState(0);

  return (
    <section id="faq" className="bg-gradient-to-b from-slate-50 to-white">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="FAQ"
          title="Questions, answered"
          desc="Quick clarity for teams evaluating the workflow."
        />

        <div className="mt-10 grid gap-3 md:grid-cols-2">
          {faqs.map((f, idx) => {
            const isOpen = open === idx;
            return (
              <button
                key={idx}
                id={`faq-q-${idx}`}
                aria-controls={`faq-a-${idx}`}
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? -1 : idx)}
                className="text-left rounded-3xl border border-slate-100 bg-white p-6 shadow-soft transition hover:border-slate-200 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="text-sm font-semibold text-slate-950">{f.q}</div>
                  <div className="text-brand-700 font-bold" aria-hidden>{isOpen ? '−' : '+'}</div>
                </div>
                {isOpen ? <div className="mt-3 text-sm leading-relaxed text-slate-600">{f.a}</div> : null}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
