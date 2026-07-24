import { Link, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../state/AuthContext.jsx';

const navItems = [
  { label: 'Dashboard', path: '/admin' },
  { label: 'Users', path: '/admin/users' },
  { label: 'Leads', path: '/admin/leads' },
  { label: 'Transcriptions', path: '/admin/transcriptions' }
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto flex min-h-screen max-w-7xl">
        <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white p-6 md:flex md:flex-col">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-brand-600" />
            <div>
              <div className="text-sm font-semibold">Admin Panel</div>
              <div className="text-xs text-slate-500">PulsePack</div>
            </div>
          </div>

          <nav className="mt-8 space-y-1">
            {navItems.map((item) => {
              const active = location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path));
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`block rounded-xl px-4 py-3 text-sm font-semibold transition ${
                    active
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto space-y-2">
            <Link
              to="/dashboard"
              className="block rounded-xl px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              ← Back to Dashboard
            </Link>
            <button
              onClick={logout}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Sign out
            </button>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4 md:hidden">
            <Link to="/admin" className="font-semibold text-sm">Admin Panel</Link>
            <button onClick={logout} className="text-sm font-semibold text-slate-600">Sign out</button>
          </header>
          <div className="p-4 sm:p-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

