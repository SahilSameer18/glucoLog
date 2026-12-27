// Login page with a calm editorial split layout.
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { getErrorMessage } from '../api/axios.js';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await login({ email, password });
      navigate('/readings');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-[100dvh] px-4 sm:px-6 lg:px-8 flex items-center">
      <div className="max-w-5xl mx-auto w-full grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 items-center py-12">
        <div className="space-y-4">
          <h1 className="text-[clamp(3.25rem,6vw,4.5rem)] font-semibold leading-[0.98] tracking-[-0.035em] text-[var(--ink)]">
            Sweety
          </h1>
          <p className="text-lg sm:text-[1.3rem] leading-[1.35] text-[var(--muted)] max-w-[30ch]">
            A quiet daily log for your blood glucose readings and monthly reports.
          </p>
        </div>

        <section className="rounded-2xl bg-[var(--surface)] p-6 sm:p-8 w-full max-w-md md:ml-auto">
          <h2 className="text-[2rem] font-normal leading-[1.1] tracking-[-0.025em] text-[var(--ink)] mb-6">
            Sign in
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div className="flex flex-col gap-2">
              <label htmlFor="email" className="text-sm font-medium text-[var(--ink)]">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg bg-[var(--field)] px-3.5 py-2.5 text-base text-[var(--ink)] placeholder:text-[var(--muted)]"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="password" className="text-sm font-medium text-[var(--ink)]">
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-lg bg-[var(--field)] px-3.5 py-2.5 text-base text-[var(--ink)] placeholder:text-[var(--muted)]"
              />
            </div>

            {error && (
              <p role="alert" className="rounded-lg bg-[var(--danger-bg)] px-3.5 py-2.5 text-sm text-[var(--danger)]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="press-btn w-full rounded-lg bg-[var(--accent)] px-4 py-2.5 text-base font-medium text-[var(--accent-ink)] hover:opacity-95 disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              {submitting ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="mt-6 text-sm text-[var(--muted)]">
            New here?{' '}
            <Link to="/register" className="font-medium text-[var(--ink)] underline">
              Create an account
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
