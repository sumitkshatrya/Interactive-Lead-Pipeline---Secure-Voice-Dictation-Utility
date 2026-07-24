import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { createApi } from '../../lib/api.js';
import { useAuth } from '../../state/AuthContext.jsx';

export default function LoginPage() {
  const { token, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, setValue, formState: { errors } } = useForm();

  if (token) return <Navigate to="/dashboard" replace />;

  const onSubmit = async (values) => {
    setError('');
    setSubmitting(true);
    try {
      const { data } = await createApi().post('/api/auth/login', values);
      login(data.token, data.user);
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to sign in. Check that the API is running.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12 sm:px-6">
      <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-soft sm:p-8">
        <Link to="/" className="text-sm font-semibold text-brand-700 hover:text-brand-800">← PulsePack</Link>
        <p className="mt-8 text-sm font-semibold text-brand-700">Secure workspace</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Welcome back</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">Sign in to review voice notes and manage your transcription workflow.</p>
        <form className="mt-7 space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div>
            <label className="text-sm font-semibold text-slate-800" htmlFor="username">Username</label>
            <input id="username" autoComplete="username" {...register('username', { required: 'Username is required' })} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100" />
            {errors.username && <p className="mt-1.5 text-xs font-medium text-red-600">{errors.username.message}</p>}
          </div>
          <div>
            <label className="text-sm font-semibold text-slate-800" htmlFor="password">Password</label>
            <input id="password" type="password" autoComplete="current-password" {...register('password', { required: 'Password is required' })} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100" />
            {errors.password && <p className="mt-1.5 text-xs font-medium text-red-600">{errors.password.message}</p>}
          </div>
          {error && <div role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</div>}
          <button disabled={submitting} className="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-soft transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60">{submitting ? 'Signing in…' : 'Sign in securely'}</button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-600">Need an account? <Link to="/signup" className="font-semibold text-brand-700 hover:text-brand-800">Create one</Link></p>
      </motion.section>
    </main>
  );
}
