// Single-line top navigation shared across protected pages.
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  function linkClass({ isActive }) {
    return isActive
      ? 'text-sm font-medium text-[var(--accent)] underline decoration-2'
      : 'text-sm font-medium text-[var(--muted)] hover:text-[var(--ink)] transition-colors';
  }

  return (
    <header className="h-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto h-full flex items-center justify-between gap-4">
        <div className="flex items-center gap-8 min-w-0">
          <NavLink
            to="/readings"
            className="text-xl font-semibold tracking-tight text-[var(--ink)] shrink-0"
          >
            Sweety
          </NavLink>

          <nav className="flex items-center gap-6" aria-label="Main navigation">
            <NavLink to="/readings" className={linkClass}>
              Readings
            </NavLink>
            <NavLink to="/reports" className={linkClass}>
              Reports
            </NavLink>
          </nav>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <span className="hidden sm:inline text-sm text-[var(--muted)] truncate max-w-[160px]">
            {user?.name}
          </span>
          <button
            type="button"
            onClick={handleLogout}
            className="press-btn rounded-lg px-3 py-1.5 text-sm font-medium text-[var(--ink)] bg-[var(--surface)] hover:bg-[var(--ink)] hover:text-[var(--surface)] cursor-pointer whitespace-nowrap"
          >
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}
