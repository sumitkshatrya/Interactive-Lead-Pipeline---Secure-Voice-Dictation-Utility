export default function Footer() {
  return (
    <footer className="border-t border-slate-100 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-brand-600 to-brand-700 shadow-soft" />
            <div>
              <div className="text-sm font-semibold">PulsePack</div>
              <div className="text-xs text-slate-500">© {new Date().getFullYear()} Interactive Lead Pipeline</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-slate-700">
            <a href="#about" className="hover:text-slate-950">About</a>
            <a href="#services" className="hover:text-slate-950">Services</a>
            <a href="#compliance" className="hover:text-slate-950">Compliance</a>
            <a href="#faq" className="hover:text-slate-950">FAQ</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

