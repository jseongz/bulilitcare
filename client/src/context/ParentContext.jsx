import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const ParentContext = createContext(null);

export function ParentProvider({ children }) {
  const [list, setList] = useState([]);
  const [selectedId, setSelectedId] = useState(() => Number(localStorage.getItem('bc_child')) || null);
  const [schedule, setSchedule] = useState([]);
  const [growth, setGrowth] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const [c, n] = await Promise.all([api.get('/children'), api.get('/notifications')]);
        setList(c.data.children);
        setNotifications(n.data.notifications);
        setSelectedId((prev) => (c.data.children.some((x) => x.id === prev) ? prev : c.data.children[0]?.id ?? null));
      } catch {
        setError('Hindi ma-load ang records. Subukan ulit mamaya.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (!selectedId) { setSchedule([]); setGrowth([]); return; }
    localStorage.setItem('bc_child', String(selectedId));
    Promise.all([
      api.get(`/children/${selectedId}/schedule`),
      api.get(`/children/${selectedId}/growth`)
    ])
      .then(([s, g]) => { setSchedule(s.data.schedule); setGrowth(g.data.records); })
      .catch(() => setError('Hindi ma-load ang records ng bata.'));
  }, [selectedId]);

  async function markRead(id) {
    await api.patch(`/notifications/${id}/read`);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: 1 } : n)));
  }

  const child = list.find((c) => c.id === selectedId) || null;
  const unread = notifications.filter((n) => !n.is_read).length;

  return (
    <ParentContext.Provider
      value={{ list, child, selectedId, setSelectedId, schedule, growth, notifications, unread, markRead, loading, error }}
    >
      {children}
    </ParentContext.Provider>
  );
}

export const useParent = () => useContext(ParentContext);
