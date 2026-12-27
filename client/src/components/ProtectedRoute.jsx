// Redirects signed-out users to /login while keeping a calm loading state.
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-[100dvh] px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-5xl mx-auto space-y-6 animate-pulse">
          <div className="h-8 w-32 rounded-lg bg-[var(--surface)]" />
          <div className="h-12 w-56 rounded-lg bg-[var(--surface)]" />
          <div className="h-40 w-full rounded-2xl bg-[var(--surface)]" />
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
