import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Ruler, LineChart as LineIcon } from 'lucide-react';
import api from '../../services/api';
import { useI18n } from '../../i18n/I18nContext';
import { useToast } from '../../components/Toast';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import { ageText, childCode, errMsg, fmtDate, todayYMD } from '../../utils';

const input = 'mt-1 w-full rounded-lg border border-slate-300 p-2.5 font-normal outline-none focus:border-pink-500';
const FILTERS = ['all', 'underweight', 'stunted', 'normal', 'no_data'];

export default function GrowthMonitor() {
  const { t } = useI18n();
  const toast = useToast();
  const [children, setChildren] = useState([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [target, setTarget] = useState(null);
  const [form, setForm] = useState({ record_date: todayYMD(), weight_kg: '', height_cm: '', notes: '' });
  const [error, setError] = useState('');

  const load = useCallback(() => api.get('/children').then((r) => setChildren(r.data.children)).catch((e) => toast(errMsg(e, t('err.generic')), 'error')), []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [load]);

  const counts = Object.fromEntries(FILTERS.map((f) => [f, f === 'all' ? children.length : children.filter((c) => c.nutrition === f).length]));
  const rows = children.filter((c) => (filter === 'all' || c.nutrition === filter) && `${c.first_name} ${c.last_name}`.toLowerCase().includes(search.toLowerCase()));

  function open(c) {
    setError('');
    setForm({ record_date: todayYMD(), weight_kg: '', height_cm: '', notes: '' });
    setTarget(c);
  }

  async function save(e) {
    e.preventDefault();
    setError('');
    try {
      await api.post(`/children/${target.id}/growth`, { ...form, weight_kg: Number(form.weight_kg), height_cm: Number(form.height_cm) });
      toast(t('detail.growthSaved'));
      setTarget(null);
      load();
    } catch (err) { setError(errMsg(err, t('err.generic'))); }
  }

  return (
    <div className="space-y-4">
      <div><h2 className="text-2xl font-bold">{t('growth.title')}</h2><p className="text-sm text-slate-500">{t('growth.subtitle')}</p></div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`rounded-lg px-3 py-2 text-xs font-semibold ${filter === f ? 'bg-pink-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}>
              {f === 'all' ? t('common.all') : t(`nutri.${f}`)} ({counts[f]})
            </button>
          ))}
        </div>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('child.searchPlaceholder')} aria-label={t('child.searchPlaceholder')} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none" />
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead><tr className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
            <th className="p-4 font-semibold">{t('child.idName')}</th><th className="p-4 font-semibold">{t('child.ageSex')}</th><th className="p-4 font-semibold">{t('growth.weight')}</th>
            <th className="p-4 font-semibold">{t('growth.height')}</th><th className="p-4 font-semibold">{t('growth.lastMeasured')}</th><th className="p-4 font-semibold">{t('growth.status')}</th><th className="p-4 text-center font-semibold">{t('common.actions')}</th>
          </tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan="7" className="p-6 text-center text-slate-400">{t('common.noResults')}</td></tr>}
            {rows.map((c) => (
              <tr key={c.id} className="border-t border-slate-100">
                <td className="p-4"><p className="font-semibold">{c.first_name} {c.last_name}</p><p className="font-mono text-[11px] text-slate-400">{childCode(c)}</p></td>
                <td className="p-4">{ageText(c.birth_date, t)} ({t(`sex.${c.sex}`)})</td>
                <td className="p-4 font-semibold">{c.latest_weight ? `${c.latest_weight} kg` : '—'}</td>
                <td className="p-4 font-semibold">{c.latest_height ? `${c.latest_height} cm` : '—'}</td>
                <td className="p-4">{c.latest_record_date ? fmtDate(c.latest_record_date) : '—'}</td>
                <td className="p-4"><StatusBadge kind="nutri" value={c.nutrition} /></td>
                <td className="p-4"><div className="flex justify-center gap-2">
                  <button onClick={() => open(c)} className="flex items-center gap-1 rounded-md bg-pink-50 px-3 py-1.5 text-xs font-semibold text-pink-700 hover:bg-pink-100"><Ruler size={13} /> {t('growth.record')}</button>
                  <Link to={`/children/${c.id}`} className="flex items-center gap-1 rounded-md bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"><LineIcon size={13} /> {t('growth.chart')}</Link>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {target && (
        <Modal title={`${t('growth.record')}: ${target.first_name} ${target.last_name}`} onClose={() => setTarget(null)}>
          <form onSubmit={save} className="space-y-3">
            {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}
            <label className="block text-sm font-medium">{t('growth.date')}<input required type="date" max={todayYMD()} className={input} value={form.record_date} onChange={(e) => setForm({ ...form, record_date: e.target.value })} /></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-medium">{t('growth.weight')} (kg)<input required type="number" step="0.01" min="0.5" className={input} value={form.weight_kg} onChange={(e) => setForm({ ...form, weight_kg: e.target.value })} /></label>
              <label className="block text-sm font-medium">{t('growth.height')} (cm)<input required type="number" step="0.1" min="20" className={input} value={form.height_cm} onChange={(e) => setForm({ ...form, height_cm: e.target.value })} /></label>
            </div>
            <label className="block text-sm font-medium">{t('growth.notes')}<input className={input} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
            <div className="flex gap-3 pt-2">
              <button className="rounded-lg bg-pink-600 px-5 py-2.5 font-semibold text-white hover:bg-pink-700">{t('growth.add')}</button>
              <button type="button" onClick={() => setTarget(null)} className="rounded-lg border px-5 py-2.5 font-semibold">{t('common.cancel')}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
