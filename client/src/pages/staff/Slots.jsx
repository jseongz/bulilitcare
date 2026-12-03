import { useCallback, useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import api from '../../services/api';
import { useI18n } from '../../i18n/I18nContext';
import { fmtDate, todayYMD, errMsg } from '../../utils';

export default function Slots() {
  const { t, lang } = useI18n();
  const [month, setMonth] = useState(todayYMD().slice(0, 7));
  const [rows, setRows] = useState([]);
  const [wd, setWd] = useState([3, 5]);
  const [cap, setCap] = useState(15);
  const [one, setOne] = useState({ date: '', capacity: 15 });
  const [err, setErr] = useState('');
  const load = useCallback(() => api.get('/slots', { params: { month } }).then((r) => setRows(r.data.slots)), [month]);
  useEffect(() => { load(); }, [load]);
  const run = async (fn) => { setErr(''); try { await fn(); load(); } catch (e) { setErr(errMsg(e, t('err.generic'))); } };
  const inp = 'rounded-lg border border-pink-200 bg-white p-2 text-sm';
  const dayName = (i) => new Date(2024, 0, 7 + i).toLocaleDateString(lang === 'tl' ? 'fil-PH' : 'en-PH', { weekday: 'short' });
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-4">
        <div className="rounded-2xl border border-pink-100 bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-lg font-bold">{t('s.gen')}</h2>
          <label className="mb-3 block text-sm font-medium">{t('s.month')}<input type="month" className={`${inp} mt-1 w-full`} value={month} onChange={(e) => setMonth(e.target.value)} /></label>
          <p className="mb-1 text-sm font-medium">{t('s.weekdays')}</p>
          <div className="mb-3 flex flex-wrap gap-1.5">{Array.from({ length: 7 }, (_, i) => <button key={i} type="button" onClick={() => setWd(wd.includes(i) ? wd.filter((x) => x !== i) : [...wd, i])} className={`rounded-full border px-3 py-1 text-xs font-semibold ${wd.includes(i) ? 'border-pink-500 bg-pink-500 text-white' : 'border-pink-200 text-pink-700'}`}>{dayName(i)}</button>)}</div>
          <label className="mb-3 block text-sm font-medium">{t('s.cap')}<input type="number" min="1" className={`${inp} mt-1 w-full`} value={cap} onChange={(e) => setCap(e.target.value)} /></label>
          <button onClick={() => run(() => api.post('/slots/generate', { month, weekdays: wd, capacity: cap }))} className="w-full rounded-full bg-pink-500 py-2.5 font-semibold text-white">{t('s.gen')}</button>
        </div>
        <div className="rounded-2xl border border-pink-100 bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-lg font-bold">{t('s.add')}</h2>
          <input type="date" className={`${inp} mb-2 w-full`} value={one.date} onChange={(e) => setOne({ ...one, date: e.target.value })} />
          <input type="number" min="1" className={`${inp} mb-3 w-full`} value={one.capacity} onChange={(e) => setOne({ ...one, capacity: e.target.value })} aria-label={t('s.cap')} />
          <button onClick={() => run(() => api.post('/slots', one))} className="w-full rounded-full border-2 border-pink-300 py-2 font-semibold text-pink-600">{t('x.save')}</button>
        </div>
      </div>
      <div className="rounded-2xl border border-pink-100 bg-white p-5 shadow-sm lg:col-span-2">
        <h2 className="mb-3 text-lg font-bold">{t('s.manage')}</h2>
        {err && <p role="alert" className="mb-3 rounded-lg bg-red-50 p-2 text-sm text-red-600">{err}</p>}
        <div className="overflow-x-auto"><table className="w-full text-left text-sm">
          <thead className="bg-pink-50 text-xs uppercase text-slate-500"><tr><th className="p-3">{t('x.prefDate')}</th><th className="p-3">{t('s.booked')}</th><th className="p-3">{t('s.cap')}</th><th className="p-3" /></tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.date} className="border-t border-pink-50"><td className="p-3 font-semibold">{fmtDate(r.date)}</td>
              <td className="p-3"><div className="flex items-center gap-2"><div className="h-2.5 w-28 overflow-hidden rounded-full bg-pink-100"><div className={`h-full rounded-full ${r.booked >= r.capacity ? 'bg-red-500' : 'bg-pink-500'}`} style={{ width: `${Math.min(100, (r.booked / r.capacity) * 100)}%` }} /></div><span className="text-xs">{r.booked}/{r.capacity}</span></div></td>
              <td className="p-3">{r.capacity}</td>
              <td className="p-3 text-right"><button onClick={() => window.confirm(t('common.delete') + '?') && run(() => api.delete(`/slots/${r.date}`))} aria-label={t('common.delete')} className="rounded-md bg-red-100 p-2 text-red-700"><Trash2 size={14} /></button></td></tr>))}
            {!rows.length && <tr><td colSpan="4" className="p-6 text-center text-slate-400">{t('common.noResults')}</td></tr>}</tbody></table></div>
      </div>
    </div>
  );
}