import { Link } from 'react-router-dom';
import { useAuth } from '../state/AuthContext.jsx';
import { motion } from 'framer-motion';

export default function UserProfilePage() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-12 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto max-w-lg"
      >
        <Link to="/dashboard" className="text-sm font-semibold text-brand-700 hover:text-brand-800">
          ← Back to Dashboard
        </Link>

        <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-soft sm:p-8">
          <div className="flex items-center gap-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-100 text-2xl font-bold text-brand-700">
              {user?.username?.charAt(0).toUpperCase() || '?'}
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-slate-900">{user?.username || 'User'}</h1>
              <span className={`mt-1 inline-block rounded-full px-3 py-0.5 text-xs font-semibold ${
                user?.role === 'admin'
                  ? 'bg-brand-100 text-brand-700'
                  : 'bg-slate-100 text-slate-600'
              }`}>
                {user?.role || 'user'}
              </span>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
              <div className="text-xs font-semibold text-slate-500">User ID</div>
              <div className="mt-1 text-sm text-slate-900">{user?.id || 'N/A'}</div>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
              <div className="text-xs font-semibold text-slate-500">Role</div>
              <div className="mt-1 text-sm capitalize text-slate-900">{user?.role || 'N/A'}</div>
            </div>
          </div>

          <div className="mt-8 space-y-3">
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                className="block w-full rounded-xl bg-brand-600 px-4 py-3 text-center text-sm font-semibold text-white shadow-soft hover:bg-brand-700"
              >
                Open Admin Panel
              </Link>
            )}
            <button
              onClick={logout}
              className="block w-full rounded-xl border border-slate-200 px-4 py-3 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Sign out
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

