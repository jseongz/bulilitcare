import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useI18n } from '../i18n/I18nContext';

// Dashboard widget: lowest stock first, as progress bars
export default function StockCard() {
  const { t } = useI18n();
  const [rows, setRows] = useState([]);
  useEffect(() => { api.get('/stock').then((r) => setRows([...r.data.stock].sort((a, b) => a.quantity / (a.low_threshold * 4 || 1) - b.quantity / (b.low_threshold * 4 || 1)).slice(0, 5))); }, []);
  return (
    <section className="rounded-2xl border border-pink-100 bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-center justify-between"><h3 className="text-lg font-bold">{t('x.stockCard')}</h3><Link to="/stock" className="text-xs font-semibold text-pink-600">{t('x.seeAll')} ›</Link></div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {rows.map((r) => { const low = r.quantity <= r.low_threshold; const pct = Math.min(100, Math.round((r.quantity / Math.max(1, r.low_threshold * 4)) * 100)); return (
          <div key={r.vaccine_id} className="rounded-xl bg-pink-50/60 p-3"><p className="truncate text-sm font-semibold">{r.name}</p>
            <div className="my-2 h-2.5 overflow-hidden rounded-full bg-white"><div className={`h-full rounded-full ${low ? 'bg-red-500' : 'bg-pink-500'}`} style={{ width: `${pct}%` }} /></div>
            <p className={`text-xs font-semibold ${low ? 'text-red-600' : 'text-slate-500'}`}>{r.quantity} {low && `· ${t('x.lowStock')}`}</p></div>); })}
      </div>
    </section>
  );
}
