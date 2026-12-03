import { useEffect, useState } from 'react';
import { HeartPulse } from 'lucide-react';
import api from '../../services/api';
import { useI18n } from '../../i18n/I18nContext';

export default function SymptomLogs() {
  const { t } = useI18n();
  const [logs, setLogs] = useState([]); const [q, setQ] = useState(''); const [fever, setFever] = useState(false);
  useEffect(() => { const id = setTimeout(() => api.get('/symptoms', { params: { q, fever: fever ? 1 : 0 } }).then((r) => setLogs(r.data.logs)), 250); return () => clearTimeout(id); }, [q, fever]);
  return (
    <div className="rounded-2xl border border-pink-100 bg-white p-5 shadow-sm">
      <h2 className="mb-4 flex items-center gap-2 text-lg font-bold"><HeartPulse className="text-pink-500" size={20} /> {t('se.logs')}</h2>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('layout.search')} className="rounded-lg border border-pink-200 px-3 py-2 text-sm" />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-pink-500" checked={fever} onChange={(e) => setFever(e.target.checked)} /> {t('se.fevOnly')}</label>
      </div>
      <div className="overflow-x-auto"><table className="w-full text-left text-sm">
        <thead className="bg-pink-50 text-xs uppercase text-slate-500"><tr><th className="p-3">{t('x.when')}</th><th className="p-3">{t('x.child')}</th><th className="p-3">{t('se.vaccine')}</th><th className="p-3">{t('se.temp')}</th><th className="p-3">{t('se.symptoms')}</th><th className="p-3">{t('x.parentName')}</th></tr></thead>
        <tbody>{logs.map((l) => { const hot = l.temperature != null && Number(l.temperature) >= 38.5; return (
          <tr key={l.id} className="border-t border-pink-50 align-top"><td className="whitespace-nowrap p-3 text-xs text-slate-500">{new Date(l.created_at).toLocaleString()}</td>
            <td className="p-3 font-semibold">{l.first_name} {l.last_name}</td><td className="p-3">{l.vaccine_name || '—'}</td>
            <td className="p-3">{l.temperature != null ? <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${hot ? 'bg-red-100 text-red-600' : 'bg-amber-50 text-amber-700'}`}>{l.temperature}°C</span> : '—'}</td>
            <td className="p-3 text-slate-600">{l.symptoms}<p className="text-xs text-slate-400">{l.care_notes}</p></td><td className="p-3">{l.parent_name}<br /><span className="text-xs text-slate-400">{l.phone}</span></td></tr>); })}
          {!logs.length && <tr><td colSpan="6" className="p-6 text-center text-slate-400">{t('common.noResults')}</td></tr>}</tbody></table></div>
    </div>
  );
}