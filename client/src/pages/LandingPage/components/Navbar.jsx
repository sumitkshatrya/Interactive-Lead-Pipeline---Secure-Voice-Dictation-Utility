import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../../state/AuthContext.jsx';

const nav = [
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Industries', href: '#industries' },
  { label: 'Compliance', href: '#compliance' },
  { label: 'FAQ', href: '#faq' }
];

export default function Navbar() {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-50">
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-white/80 to-transparent backdrop-blur" />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between border-b border-slate-100/70">
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className="flex items-center gap-3"
          >
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-brand-600 to-brand-700 shadow-soft" />
            <div className="leading-tight">
              <div className="text-sm font-semibold tracking-tight">PulsePack</div>
              <div className="text-xs text-slate-500">Secure Lead & Voice Pipeline</div>
            </div>
          </motion.div>

          <nav className="hidden items-center gap-6 md:flex">
            {nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-slate-600 hover:text-slate-900"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {user ? (
              <Link
                to="/dashboard"
                className="hidden rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 md:inline-flex"
              >
                Hi, {user.username}
              </Link>
            ) : (
              <Link
                to="/login"
                className="hidden rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 md:inline-flex"
              >
                Login
              </Link>
            )}
            <button
              onClick={() => navigate('/lead')}
              className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-soft transition hover:bg-slate-800"
            >
              {user ? 'Create Lead' : 'Get Pricing'}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
