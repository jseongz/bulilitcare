import { useEffect, useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import api from '../../services/api';
import { useI18n } from '../../i18n/I18nContext';

export default function PurokReport() {
  const { t } = useI18n();
  const [rows, setRows] = useState([]);
  useEffect(() => { api.get('/purok').then((r) => setRows(r.data.rows)); }, []);
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-pink-100 bg-white p-5 shadow-sm">
        <div className="mb-2 flex items-center justify-between"><h2 className="text-lg font-bold">{t('x.purok')}</h2><button onClick={() => window.print()} className="no-print rounded-lg bg-pink-50 px-3 py-1.5 text-sm font-semibold text-pink-700">{t('common.print')}</button></div>
        <div className="h-64"><ResponsiveContainer><BarChart data={rows} margin={{ left: -20 }}><CartesianGrid strokeDasharray="3 3" stroke="#fbcfe8" /><XAxis dataKey="purok" fontSize={12} /><YAxis fontSize={12} domain={[0, 100]} unit="%" /><Tooltip /><Bar dataKey="coverage" name={t('x.coverage')} fill="#ec4899" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div>
      </div>
      <div id="print-area" className="overflow-x-auto rounded-2xl border border-pink-100 bg-white shadow-sm"><table className="w-full text-left text-sm">
        <thead className="bg-pink-50 text-xs uppercase text-slate-500"><tr>{['x.purok', 'x.parents', 'x.children', 'x.upToDate', 'x.coverage'].map((k) => <th key={k} className="p-3">{t(k)}</th>)}</tr></thead>
        <tbody>{rows.map((r) => (
          <tr key={r.purok} className="border-t border-pink-50"><td className="p-3 font-semibold">{r.purok}</td><td className="p-3">{r.parents}</td><td className="p-3">{r.children}</td><td className="p-3">{r.up_to_date}/{r.children}</td>
            <td className="w-56 p-3"><div className="flex items-center gap-2"><div className="h-2.5 flex-1 overflow-hidden rounded-full bg-pink-100"><div className="h-full rounded-full bg-pink-500" style={{ width: `${r.coverage}%` }} /></div><span className="text-xs font-semibold">{r.coverage}%</span></div></td></tr>))}
          {!rows.length && <tr><td colSpan="5" className="p-6 text-center text-slate-400">{t('common.noResults')}</td></tr>}</tbody></table></div>
    </div>
  );
}
