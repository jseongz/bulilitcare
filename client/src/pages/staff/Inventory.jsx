import { useCallback, useEffect, useState } from 'react';
import api from '../../services/api';
import { useI18n } from '../../i18n/I18nContext';

export default function Inventory() {
  const { t } = useI18n();
  const [rows, setRows] = useState([]); const [sum, setSum] = useState({ low: 0, near_expiry: 0 });
  const load = useCallback(() => api.get('/stock').then((r) => { setRows(r.data.stock); setSum({ low: r.data.low, near_expiry: r.data.near_expiry }); }), []);
  useEffect(() => { load(); }, [load]);
  const edit = (id, k, v) => setRows((rs) => rs.map((r) => (r.vaccine_id === id ? { ...r, [k]: v } : r)));
  const inp = 'w-20 rounded-lg border border-pink-200 p-1.5 text-sm';
  const badge = (cls, text) => <span className={`mr-1 rounded-full px-2 py-0.5 text-xs font-bold ${cls}`}>{text}</span>;
  return (
    <div className="rounded-2xl border border-pink-100 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-bold">{t('x.stock')}</h2>
        <div className="flex gap-2 text-xs font-bold">{badge('bg-red-50 text-red-600', `${sum.low} ${t('st.alerts')}`)}{badge('bg-amber-50 text-amber-700', `${sum.near_expiry} ${t('st.alerts2')}`)}</div></div>
      <div className="overflow-x-auto"><table className="w-full text-left text-sm">
        <thead className="bg-pink-50 text-xs uppercase text-slate-500"><tr>{['x.vaccine', 'x.qty', 'x.low', 'st.expiry', 'x.dosesGiven', 'vt.status', ''].map((k) => <th key={k} className="p-3">{k && t(k)}</th>)}</tr></thead>
        <tbody>{rows.map((r) => { const low = r.quantity <= r.low_threshold; const d = r.days_to_expiry; const expired = d !== null && d < 0; const near = d !== null && d >= 0 && d <= 30; return (
          <tr key={r.vaccine_id} className="border-t border-pink-50">
            <td className="p-3 font-semibold">{r.name}<br /><span className="text-xs font-normal text-slate-400">{r.age_label}</span></td>
            <td className="p-3"><input type="number" min="0" className={inp} value={r.quantity} onChange={(e) => edit(r.vaccine_id, 'quantity', e.target.value)} /></td>
            <td className="p-3"><input type="number" min="0" className={inp} value={r.low_threshold} onChange={(e) => edit(r.vaccine_id, 'low_threshold', e.target.value)} /></td>
            <td className="p-3"><input type="date" className="rounded-lg border border-pink-200 p-1.5 text-sm" value={r.expiry_date || ''} onChange={(e) => edit(r.vaccine_id, 'expiry_date', e.target.value)} /></td>
            <td className="p-3">{r.doses_given}</td>
            <td className="p-3">{!low && !expired && !near && badge('bg-pink-50 text-pink-700', t('x.ok'))}{low && badge('bg-red-50 text-red-600', t('x.lowStock'))}{expired && badge('bg-red-100 text-red-700', t('st.expired'))}{near && badge('bg-amber-50 text-amber-700', t('st.near'))}</td>
            <td className="p-3"><button onClick={() => api.put(`/stock/${r.vaccine_id}`, r).then(load)} className="rounded-md bg-pink-500 px-3 py-1.5 text-xs font-semibold text-white">{t('x.save')}</button></td></tr>); })}</tbody></table></div>
    </div>
  );
}