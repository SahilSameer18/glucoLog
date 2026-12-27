// Holds the current logged-in user and auth actions for the app.
import { useEffect, useState } from 'react';
import { authApi } from '../api/authApi.js';
import { AuthContext } from './authContext.js';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session from the httpOnly cookie on first page load.
  useEffect(() => {
    let active = true;

    async function loadUser() {
      try {
        const data = await authApi.me();
        if (active) setUser(data.user);
      } catch {
        // A 401 here simply means the user is not logged in yet.
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadUser();

    return () => {
      active = false;
    };
  }, []);

  async function login(credentials) {
    const data = await authApi.login(credentials);
    setUser(data.user);
    return data.user;
  }

  async function register(details) {
    const data = await authApi.register(details);
    setUser(data.user);
    return data.user;
  }

  async function logout() {
    await authApi.logout();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
