import { useCallback, useEffect, useState } from 'react';
import { PhoneCall } from 'lucide-react';
import api from '../../services/api';
import { useI18n } from '../../i18n/I18nContext';

const tone = { contacted: 'bg-sky-50 text-sky-700', scheduled: 'bg-pink-50 text-pink-700', unreachable: 'bg-amber-50 text-amber-700', refused: 'bg-red-50 text-red-600' };

export default function Followups() {
  const { t } = useI18n();
  const [rows, setRows] = useState([]); const [puroks, setPuroks] = useState({});
  const [q, setQ] = useState(''); const [purok, setPurok] = useState(''); const [status, setStatus] = useState('');
  const load = useCallback(() => api.get('/followups', { params: { q, purok, status } }).then((r) => { setRows(r.data.rows); setPuroks(r.data.puroks); }), [q, purok, status]);
  useEffect(() => { const id = setTimeout(load, 250); return () => clearTimeout(id); }, [load]);

  async function log(r) {
    const st = (window.prompt(t('f.pick'), 'contacted') || '').trim().toLowerCase();
    if (!['contacted', 'scheduled', 'unreachable', 'refused'].includes(st)) return;
    const note = window.prompt(t('f.note')) || '';
    await api.post('/followups', { child_id: r.child_id, status: st, note }); load();
  }
  const sel = 'rounded-lg border border-pink-200 bg-white px-3 py-2 text-sm';
  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-pink-100 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold">{t('f.title')}</h2><p className="mb-4 text-xs text-slate-400">{t('f.sub')}</p>
        <div className="mb-4 flex flex-wrap gap-2">
          <button onClick={() => setPurok('')} className={`rounded-full border px-3 py-1 text-xs font-semibold ${!purok ? 'border-pink-500 bg-pink-500 text-white' : 'border-pink-200 text-pink-700'}`}>{t('f.allPurok')}</button>
          {Object.entries(puroks).map(([p, n]) => <button key={p} onClick={() => setPurok(p)} className={`rounded-full border px-3 py-1 text-xs font-semibold ${purok === p ? 'border-pink-500 bg-pink-500 text-white' : 'border-pink-200 text-pink-700'}`}>{p} · {n}</button>)}
        </div>
        <div className="mb-4 flex flex-wrap gap-2">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('layout.search')} className={sel} />
          <select value={status} onChange={(e) => setStatus(e.target.value)} className={sel}><option value="">{t('f.allStatus')}</option><option value="none">{t('f.none')}</option>{Object.keys(tone).map((s) => <option key={s} value={s}>{t(`f.${s}`)}</option>)}</select>
        </div>
        <div className="overflow-x-auto"><table className="w-full text-left text-sm">
          <thead className="bg-pink-50 text-xs uppercase text-slate-500"><tr><th className="p-3">{t('x.child')}</th><th className="p-3">{t('x.parentName')}</th><th className="p-3">{t('f.overdue')}</th><th className="p-3">{t('f.last')}</th><th className="p-3" /></tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.child_id} className="border-t border-pink-50 align-top">
              <td className="p-3 font-semibold">{r.first_name} {r.last_name}<br /><span className="text-xs font-normal text-slate-400">{r.purok}</span></td>
              <td className="p-3">{r.parent_name}<br />{r.phone ? <a href={`tel:${r.phone}`} className="text-xs text-pink-600">{r.phone}</a> : <span className="text-xs text-slate-300">—</span>}</td>
              <td className="p-3">{r.overdue_count > 0 && <><b className="text-red-500">{r.overdue_count}</b> · {r.days_overdue} {t('f.days')}<br /><span className="text-xs text-slate-400">{r.vaccines}</span></>}
                {r.no_shows > 0 && <p className="mt-1 inline-block rounded-full bg-red-50 px-2 py-0.5 text-xs font-bold text-red-600">{t('r.noShowN', { n: r.no_shows })}</p>}</td>
              <td className="p-3"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${tone[r.last_status] || 'bg-slate-100 text-slate-500'}`}>{r.last_status ? t(`f.${r.last_status}`) : t('f.none')}</span>
                {r.last_note && <p className="mt-1 text-xs text-slate-500">{r.last_note}</p>}</td>
              <td className="p-3 text-right"><button onClick={() => log(r)} className="inline-flex items-center gap-1 rounded-md bg-pink-500 px-3 py-1.5 text-xs font-semibold text-white"><PhoneCall size={13} /> {t('f.log')}</button></td></tr>))}
            {!rows.length && <tr><td colSpan="5" className="p-6 text-center text-slate-400">{t('common.noResults')}</td></tr>}</tbody></table></div>
      </div>
    </div>
  );
}