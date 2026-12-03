import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import api from '../../services/api';
import { useI18n } from '../../i18n/I18nContext';
import { useToast } from '../../components/Toast';
import VaccineTable from '../../components/VaccineTable';
import GrowthChart from '../../components/GrowthChart';
import StatusBadge from '../../components/StatusBadge';
import { ageText, childCode, errMsg, fmtDate, todayYMD } from '../../utils';

export default function ChildDetail() {
  const { id } = useParams();
  const { t } = useI18n();
  const toast = useToast();
  const [child, setChild] = useState(null);
  const [schedule, setSchedule] = useState([]);
  const [growth, setGrowth] = useState([]);
  const [error, setError] = useState('');
  const [mode, setMode] = useState('weight');
  const [gForm, setGForm] = useState({ record_date: todayYMD(), weight_kg: '', height_cm: '', notes: '' });

  const load = useCallback(async () => {
    try {
      const [c, s, g] = await Promise.all([api.get(`/children/${id}`), api.get(`/children/${id}/schedule`), api.get(`/children/${id}/growth`)]);
      setChild(c.data.child); setSchedule(s.data.schedule); setGrowth(g.data.records);
    } catch (e) { setError(errMsg(e, t('err.generic'))); }
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [load]);

  async function act(fn, ok) {
    try { await fn(); toast(ok); await load(); } catch (e) { toast(errMsg(e, t('err.generic')), 'error'); }
  }
  const give = (vaccine_id, date_given) => act(() => api.post(`/children/${id}/vaccinations`, { vaccine_id, date_given }), t('detail.vaxSaved'));
  const undo = (vid) => window.confirm(t('detail.confirmUndo')) && act(() => api.delete(`/vaccinations/${vid}`), t('detail.vaxRemoved'));
  const delGrowth = (gid) => window.confirm(t('detail.confirmDelGrowth')) && act(() => api.delete(`/growth/${gid}`), t('detail.growthDeleted'));
  const addGrowth = (e) => {
    e.preventDefault();
    act(async () => {
      await api.post(`/children/${id}/growth`, { ...gForm, weight_kg: Number(gForm.weight_kg), height_cm: Number(gForm.height_cm) });
      setGForm({ record_date: todayYMD(), weight_kg: '', height_cm: '', notes: '' });
    }, t('detail.growthSaved'));
  };

  if (error && !child) return <p role="alert" className="rounded-lg bg-red-100 p-3 text-red-700">{error}</p>;
  if (!child) return <p>{t('common.loading')}</p>;
  const field = 'mt-1 w-full rounded-lg border border-slate-300 p-2 font-normal';

  return (
    <div className="space-y-6">
      <Link to="/children" className="text-sm text-pink-700 hover:underline">← {t('detail.back')}</Link>
      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-bold">{child.first_name} {child.last_name} <span className="font-mono text-sm font-normal text-slate-400">{childCode(child)}</span></h2>
        <p className="mt-1 text-sm text-slate-500">
          {t(`sex.${child.sex}`)} · {ageText(child.birth_date, t)} · {t('detail.born', { date: fmtDate(child.birth_date) })} · {t('card.parent')}: {child.parent_name} ({child.parent_phone || t('common.noPhone')}) · {child.address || '—'}
        </p>
      </div>

      <section className="overflow-hidden rounded-2xl border bg-white shadow-sm">
        <h3 className="p-5 pb-0 text-xl font-bold">{t('detail.vaccinations')}</h3>
        <VaccineTable schedule={schedule} staff onGive={give} onUndo={undo} />
      </section>

      <section className="rounded-2xl border bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-xl font-bold">{t('detail.growth')}</h3>
          <div className="flex rounded-lg bg-slate-100 p-1 text-xs font-semibold">
            {['weight', 'height'].map((k) => (
              <button key={k} onClick={() => setMode(k)} className={`rounded-md px-3 py-1.5 ${mode === k ? 'bg-white text-pink-700 shadow' : 'text-slate-500'}`}>{t(`growth.${k}`)}</button>
            ))}
          </div>
        </div>
        <GrowthChart records={growth} mode={mode} name={child.first_name} />
        <p className="text-xs text-slate-400">{t('growth.legend')}</p>

        <form onSubmit={addGrowth} className="mt-4 grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-5">
          <label className="text-xs font-medium">{t('growth.date')}<input required type="date" max={todayYMD()} className={field} value={gForm.record_date} onChange={(e) => setGForm({ ...gForm, record_date: e.target.value })} /></label>
          <label className="text-xs font-medium">{t('growth.weight')} (kg)<input required type="number" step="0.01" min="0.5" className={field} value={gForm.weight_kg} onChange={(e) => setGForm({ ...gForm, weight_kg: e.target.value })} /></label>
          <label className="text-xs font-medium">{t('growth.height')} (cm)<input required type="number" step="0.1" min="20" className={field} value={gForm.height_cm} onChange={(e) => setGForm({ ...gForm, height_cm: e.target.value })} /></label>
          <label className="text-xs font-medium">{t('growth.notes')}<input className={field} value={gForm.notes} onChange={(e) => setGForm({ ...gForm, notes: e.target.value })} /></label>
          <button className="self-end rounded-lg bg-pink-600 px-4 py-2 text-sm font-semibold text-white hover:bg-pink-700">{t('growth.add')}</button>
        </form>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead className="text-xs uppercase text-slate-400"><tr>
              <th className="p-3">{t('growth.date')}</th><th className="p-3">{t('growth.ageMonths')}</th><th className="p-3">{t('growth.weight')}</th><th className="p-3">{t('growth.height')}</th><th className="p-3">{t('growth.status')}</th><th className="p-3" />
            </tr></thead>
            <tbody>
              {[...growth].reverse().map((r) => (
                <tr key={r.id} className="border-t">
                  <td className="p-3">{fmtDate(r.record_date)}</td><td className="p-3">{r.age_months}</td>
                  <td className="p-3">{r.weight_kg} kg</td><td className="p-3">{r.height_cm} cm</td>
                  <td className="p-3"><div className="flex gap-1">
                    <StatusBadge kind="nutri" value={r.status} />
                    {r.height_status === 'stunted' && <StatusBadge kind="nutri" value="stunted" />}
                  </div></td>
                  <td className="p-3"><button onClick={() => delGrowth(r.id)} aria-label={t('common.delete')} className="text-red-500"><Trash2 size={16} /></button></td>
                </tr>
              ))}
              {!growth.length && <tr><td colSpan="6" className="p-4 text-center text-slate-400">{t('chart.empty')}</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
