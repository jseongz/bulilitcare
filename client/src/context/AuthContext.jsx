import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';
import { useI18n } from '../i18n/I18nContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { setLang } = useI18n();
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('bc_user')); } catch { return null; }
  });

  // Auto-logout after 15 minutes without activity (privacy)
  useEffect(() => {
    if (!user) return undefined;
    let timer;
    const out = () => { localStorage.removeItem('bc_token'); localStorage.removeItem('bc_user'); setUser(null); window.alert('You were logged out because of inactivity.'); };
    const reset = () => { clearTimeout(timer); timer = setTimeout(out, 15 * 60 * 1000); };
    const evs = ['mousemove', 'keydown', 'click', 'touchstart', 'scroll'];
    evs.forEach((e) => window.addEventListener(e, reset)); reset();
    return () => { clearTimeout(timer); evs.forEach((e) => window.removeEventListener(e, reset)); };
  }, [user]);

  async function login(username, password) {
    const { data } = await api.post('/auth/login', { username, password });
    localStorage.setItem('bc_token', data.token);
    localStorage.setItem('bc_user', JSON.stringify(data.user));
    if (data.user.language) setLang(data.user.language);
    setUser(data.user);
    return data.user;
  }

  function logout() {
    localStorage.removeItem('bc_token');
    localStorage.removeItem('bc_user');
    setUser(null);
  }

  // Language switch: applies immediately and is saved to the account
  function changeLanguage(l) {
    setLang(l);
    if (user) api.put('/auth/language', { language: l }).catch(() => {});
  }

  return <AuthContext.Provider value={{ user, login, logout, changeLanguage }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
