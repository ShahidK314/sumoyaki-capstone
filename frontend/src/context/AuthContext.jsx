import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getCurrentAdmin, logoutAdmin } from '../api/authApi';
import { setUnauthorizedHandler } from '../api/apiClient';
import { clearPersistedQuickInput } from '../utils/mockAiExtractService';

const AuthContext = createContext({
  admin: null,
  status: 'unauthenticated',
  enforceAuth: false,
  setAuthenticatedAdmin: () => {},
  refreshSession: async () => null,
  logout: async () => {},
});

export function AuthProvider({
  enforceAuth = import.meta.env.MODE !== 'test',
  fetchSession = getCurrentAdmin,
  performLogout = logoutAdmin,
  initialAdmin = null,
  children,
}) {
  const [admin, setAdmin] = useState(initialAdmin);
  const [status, setStatus] = useState(() => {
    if (!enforceAuth) return 'authenticated';
    return initialAdmin ? 'authenticated' : 'checking';
  });

  const setAuthenticatedAdmin = useCallback((nextAdmin) => {
    if (nextAdmin) {
      setAdmin(nextAdmin);
      setStatus('authenticated');
    } else {
      setAdmin(null);
      setStatus('unauthenticated');
    }
  }, []);

  const refreshSession = useCallback(async () => {
    if (!enforceAuth) {
      setStatus('authenticated');
      return admin;
    }
    setStatus('checking');
    try {
      const currentAdmin = await fetchSession();
      if (currentAdmin) {
        setAdmin(currentAdmin);
        setStatus('authenticated');
        return currentAdmin;
      }
      setAdmin(null);
      setStatus('unauthenticated');
      return null;
    } catch {
      setAdmin(null);
      setStatus('unauthenticated');
      return null;
    }
  }, [enforceAuth, fetchSession]);

  const logout = useCallback(async () => {
    try {
      await performLogout();
    } catch {
      // Tetap bersihkan state sesi di memori agar area Admin terkunci di sisi klien.
    } finally {
      clearPersistedQuickInput();
      setAdmin(null);
      setStatus('unauthenticated');
    }
  }, [performLogout]);

  useEffect(() => {
    if (!enforceAuth) return undefined;

    setUnauthorizedHandler(() => {
      clearPersistedQuickInput();
      setAdmin(null);
      setStatus('unauthenticated');
    });

    return () => {
      setUnauthorizedHandler(null);
    };
  }, [enforceAuth]);

  useEffect(() => {
    if (enforceAuth && !initialAdmin) {
      refreshSession();
    }
  }, [enforceAuth, initialAdmin, refreshSession]);

  const value = useMemo(
    () => ({
      admin,
      status,
      enforceAuth,
      setAuthenticatedAdmin,
      refreshSession,
      logout,
    }),
    [admin, status, enforceAuth, setAuthenticatedAdmin, refreshSession, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
