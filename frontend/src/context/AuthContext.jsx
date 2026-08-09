import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { signOut } from 'firebase/auth';
import { loginUser, registerUser, getMe, phoneAuth } from '../api/authService';
import { auth, isFirebaseConfigured, getMissingFirebaseVars } from '../lib/firebase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('farmtwin_user');
    return raw ? JSON.parse(raw) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('farmtwin_token');
    if (!token) {
      setLoading(false);
      return;
    }
    getMe()
      .then((u) => {
        setUser(u);
        localStorage.setItem('farmtwin_user', JSON.stringify(u));
      })
      .catch(() => {
        localStorage.removeItem('farmtwin_token');
        localStorage.removeItem('farmtwin_user');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const persistSession = (data) => {
    localStorage.setItem('farmtwin_token', data.access_token);
    localStorage.setItem('farmtwin_user', JSON.stringify(data.user));
    setUser(data.user);
  };

  const login = useCallback(async (email, password) => {
    const data = await loginUser({ email, password });
    persistSession(data);
    return data;
  }, []);

  const register = useCallback(async (full_name, email, password, phone = null) => {
    const data = await registerUser({ full_name, email, password, phone });
    persistSession(data);
    return data;
  }, []);

  const loginWithPhone = useCallback(async (idToken, phone) => {
    const data = await phoneAuth(idToken, phone);
    persistSession(data);
    return data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('farmtwin_token');
    localStorage.removeItem('farmtwin_user');
    setUser(null);
    if (auth) {
      signOut(auth).catch(() => {});
    }
  }, []);

  const updateUserLocal = useCallback((partial) => {
    setUser((prev) => {
      const next = { ...prev, ...partial };
      localStorage.setItem('farmtwin_user', JSON.stringify(next));
      return next;
    });
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, loginWithPhone, logout, updateUserLocal, isFirebaseConfigured, getMissingFirebaseVars }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

