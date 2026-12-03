import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const SettingsContext = createContext(null);

const FALLBACK = {
  center_name: 'Barangay Health Center', zone: '', address: '', open_days: [1, 2, 3, 4, 5], open_hour: 8, close_hour: 17, coverage_target: 85,
  announcement: { title: '', tag: '', text: '' }, schedule: { title: '', tag: '', text: '' }, worker: { name: '', contact: '' }
};

export function SettingsProvider({ children }) {
  const { user } = useAuth();
  const [settings, setSettings] = useState(FALLBACK);

  const reload = useCallback(async () => {
    try {
      const { data } = await api.get('/settings');
      setSettings(data.settings);
    } catch { /* keep fallback */ }
  }, []);

  useEffect(() => { if (user) reload(); }, [user, reload]);

  async function save(next) {
    const { data } = await api.put('/settings', next);
    setSettings(data.settings);
  }

  function isOpenNow() {
    const n = new Date();
    return settings.open_days.includes(n.getDay()) && n.getHours() >= settings.open_hour && n.getHours() < settings.close_hour;
  }

  return <SettingsContext.Provider value={{ settings, save, reload, isOpenNow }}>{children}</SettingsContext.Provider>;
}

export const useSettings = () => useContext(SettingsContext);
