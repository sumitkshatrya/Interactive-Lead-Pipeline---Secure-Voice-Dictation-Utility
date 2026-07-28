import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../state/AuthContext.jsx';

function FormField({ id, label, type = 'text', error, registerConfig, register }) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-slate-800">
        {label}
      </label>
      <input
        id={id}
        type={type}
        {...register(id, registerConfig)}
        className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
      />
      {error && <p className="mt-1.5 text-xs font-medium text-red-600">{error.message}</p>}
    </div>
  );
}

export default function LoginPage() {
  const navigate = useNavigate();
  const { api, login } = useAuth();
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({ mode: 'onBlur' });

  const onSubmit = handleSubmit(async (values) => {
    setError('');
    setSubmitting(true);
    try {
      const { data } = await api.post('/api/auth/login', values);
      login(data.token, data.user);
      // Redirect to the lead form page after successful login
      navigate('/lead');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <main className="flex min-h-full flex-1 items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-soft">
          <h1 className="text-2xl font-semibold text-slate-900">Welcome Back</h1>
          <p className="mt-1 text-sm text-slate-500">Log in to continue to the dashboard.</p>
        </div>

        <form onSubmit={onSubmit} className="mt-4 rounded-2xl border border-slate-200 bg-white p-8 shadow-soft">
          <div className="space-y-5">
            <FormField id="username" label="Username" error={errors.username} register={register} registerConfig={{ required: 'Username is required' }} />
            <FormField id="password" label="Password" type="password" error={errors.password} register={register} registerConfig={{ required: 'Password is required' }} />
          </div>

          {error && (
            <div role="alert" className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          <div className="mt-8">
            <button type="submit" disabled={submitting} className="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-soft transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60">
              {submitting ? 'Logging in...' : 'Login'}
            </button>
          </div>

          <p className="mt-6 text-center text-sm text-slate-500">
            Don't have an account?{' '}
            <Link to="/signup" className="font-semibold text-brand-700 hover:text-brand-800">Sign up</Link>
          </p>
        </form>
      </div>
    </main>
  );
}