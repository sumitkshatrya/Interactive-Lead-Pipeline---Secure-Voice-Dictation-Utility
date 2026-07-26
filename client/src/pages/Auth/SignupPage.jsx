import { useState, useId } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { createApi } from '../../lib/api.js';
import { useAuth } from '../../state/AuthContext.jsx';

export default function SignupPage() {
  const { token, login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, watch, formState: { errors } } = useForm({ defaultValues: { requestedRole: 'user' } });
  if (token) return <Navigate to="/dashboard" replace />;

  const onSubmit = async (values) => {
    setError(''); setSubmitting(true);
    try {
      const api = axios.create({
        baseURL: 'https://interactive-lead-pipeline-secure-voice.onrender.com'
      });
      const { data } = await api.post('/api/auth/signup', values);
      login(data.token, data.user);
      navigate('/dashboard', { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to create your account.');
    } finally { setSubmitting(false); }
  };

  const selectedRole = watch('requestedRole');
  const adminInviteCodeId = useId();

  return <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12 sm:px-6"><motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-soft sm:p-8">
    <Link to="/" className="text-sm font-semibold text-brand-700 hover:text-brand-800">← PulsePack</Link>
    <p className="mt-8 text-sm font-semibold text-brand-700">Create workspace access</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Create your account</h1>
    <form className="mt-7 space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div><label htmlFor="signup-username" className="text-sm font-semibold text-slate-800">Username</label><input id="signup-username" autoComplete="username" {...register('username', { required: 'Username is required', minLength: { value: 3, message: 'Use at least 3 characters' } })} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100" />{errors.username && <p className="mt-1.5 text-xs text-red-600">{errors.username.message}</p>}</div>
      <div><label htmlFor="signup-password" className="text-sm font-semibold text-slate-800">Password</label><input id="signup-password" type="password" autoComplete="new-password" {...register('password', { required: 'Password is required', minLength: { value: 8, message: 'Use at least 8 characters' } })} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100" />{errors.password && <p className="mt-1.5 text-xs text-red-600">{errors.password.message}</p>}</div>
      <fieldset><legend className="text-sm font-semibold text-slate-800">Account type</legend><div className="mt-2 grid grid-cols-2 gap-3"><label className="rounded-xl border border-slate-200 p-3 text-sm"><input type="radio" value="user" {...register('requestedRole')} className="mr-2" />User</label><label className="rounded-xl border border-slate-200 p-3 text-sm"><input type="radio" value="admin" {...register('requestedRole')} className="mr-2" />Admin</label></div></fieldset>
      {error && <div role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</div>}
      {selectedRole === 'admin' && ( // Use adminInviteCodeId for unique ID
        <div>
          <label htmlFor={adminInviteCodeId} className="text-sm font-semibold text-slate-800">Admin Invite Code</label>
          <input id={adminInviteCodeId} type="password" {...register('adminInviteCode', { required: 'Admin invite code is required' })} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100" />
          {errors.adminInviteCode && <p className="mt-1.5 text-xs text-red-600">{errors.adminInviteCode.message}</p>}
        </div>
      )}
      <button disabled={submitting} className="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-soft hover:bg-slate-800 disabled:opacity-60">{submitting ? 'Creating account…' : 'Create account'}</button>
    </form><p className="mt-6 text-center text-sm text-slate-600">Already registered? <Link to="/login" className="font-semibold text-brand-700 hover:text-brand-800">Sign in</Link></p>
  </motion.section></main>;
}
