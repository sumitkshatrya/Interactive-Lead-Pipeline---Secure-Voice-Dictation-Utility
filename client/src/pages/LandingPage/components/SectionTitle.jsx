export default function SectionTitle({ eyebrow, title, desc, align = 'left' }) {
  const alignClass = align === 'center' ? 'text-center' : 'text-left';
  return (
    <div className={`${alignClass} max-w-2xl`}>
      {eyebrow ? (
        <div className="text-sm font-semibold text-brand-700">{eyebrow}</div>
      ) : null}
      <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{title}</h2>
      {desc ? <p className="mt-3 text-lg text-slate-600">{desc}</p> : null}
    </div>
  );
}

