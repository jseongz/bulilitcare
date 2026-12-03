import { useEffect, useState } from 'react';
import { ScrollText, Search } from 'lucide-react';
import api from '../../services/api';
import { useI18n } from '../../i18n/I18nContext';

const ACTIONS = ['LOGIN', 'LOGIN_FAILED', 'CREATE', 'UPDATE', 'DELETE'];
const color = { LOGIN: 'bg-sky-50 text-sky-700', LOGIN_FAILED: 'bg-red-50 text-red-600', CREATE: 'bg-pink-50 text-pink-700', UPDATE: 'bg-amber-50 text-amber-700', DELETE: 'bg-red-50 text-red-600' };

export default function ActivityLogs() {
  const { t } = useI18n();
  const [logs, setLogs] = useState([]); const [total, setTotal] = useState(0);
  const [q, setQ] = useState(''); const [action, setAction] = useState(''); const [role, setRole] = useState(''); const [page, setPage] = useState(1);
  useEffect(() => {
    const id = setTimeout(() => api.get('/logs', { params: { q, action, role, page } }).then((r) => { setLogs(r.data.logs); setTotal(r.data.total); }), 250);
    return () => clearTimeout(id);
  }, [q, action, role, page]);
  const sel = 'rounded-lg border border-pink-200 bg-white px-3 py-2 text-sm';
  return (
    <div className="rounded-2xl border border-pink-100 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2"><ScrollText className="text-pink-500" /><div><h2 className="text-lg font-bold">{t('x.logs')}</h2><p className="text-xs text-slate-400">{t('x.logsSub')}</p></div></div>
      <div className="mb-4 flex flex-wrap gap-2">
        <div className="flex items-center gap-2 rounded-lg border border-pink-200 px-3"><Search size={14} className="text-pink-400" /><input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder={t('x.logsSearch')} className="py-2 text-sm outline-none" /></div>
        <select className={sel} value={action} onChange={(e) => { setAction(e.target.value); setPage(1); }}><option value="">{t('x.logsAll')}</option>{ACTIONS.map((a) => <option key={a}>{a}</option>)}</select>
        <select className={sel} value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }}><option value="">{t('common.all')}</option>{['superadmin', 'admin', 'health_worker', 'parent'].map((r) => <option key={r} value={r}>{t(`role.${r}`)}</option>)}</select>
      </div>
      <div className="overflow-x-auto"><table className="w-full text-left text-sm">
        <thead className="bg-pink-50 text-xs uppercase text-slate-500"><tr>{['when', 'user', 'action', 'detail'].map((k) => <th key={k} className="p-3">{t(`x.${k}`)}</th>)}</tr></thead>
        <tbody>{logs.map((l) => (
          <tr key={l.id} className="border-t border-pink-50">
            <td className="whitespace-nowrap p-3 text-xs text-slate-500">{new Date(l.created_at).toLocaleString()}</td>
            <td className="p-3">{l.user_name || '—'} <span className="text-xs text-slate-400">{l.role && t(`role.${l.role}`)}</span></td>
            <td className="p-3"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${color[l.action] || 'bg-slate-100'}`}>{l.action}</span></td>
            <td className="p-3 text-xs text-slate-500">{l.detail}</td>
          </tr>))}
          {!logs.length && <tr><td colSpan="4" className="p-6 text-center text-slate-400">{t('common.noResults')}</td></tr>}
        </tbody></table></div>
      <div className="mt-4 flex items-center justify-between text-sm">
        <button disabled={page < 2} onClick={() => setPage(page - 1)} className="rounded-lg bg-pink-50 px-3 py-1.5 font-semibold text-pink-700 disabled:opacity-40">{t('x.prev')}</button>
        <span className="text-xs text-slate-400">{page} / {Math.max(1, Math.ceil(total / 20))}</span>
        <button disabled={page * 20 >= total} onClick={() => setPage(page + 1)} className="rounded-lg bg-pink-50 px-3 py-1.5 font-semibold text-pink-700 disabled:opacity-40">{t('x.next')}</button>
      </div>
    </div>
  );
}