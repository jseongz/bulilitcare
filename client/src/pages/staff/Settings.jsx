import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { useI18n } from '../../i18n/I18nContext';
import { useToast } from '../../components/Toast';
import LanguagePicker from '../../components/LanguagePicker';
import { errMsg } from '../../utils';

const input = 'mt-1 w-full rounded-lg border border-slate-300 p-2.5 font-normal outline-none focus:border-pink-500 disabled:bg-slate-50 disabled:text-slate-500';
const DAYS = [0, 1, 2, 3, 4, 5, 6];

export default function StaffSettings() {
  const { t } = useI18n();
  const { user } = useAuth();
  const { settings, save } = useSettings();
  const toast = useToast();
  const [f, setF] = useState(settings);
  const [busy, setBusy] = useState(false);
  const canEdit = user.role === 'superadmin';

  useEffect(() => setF(settings), [settings]);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const nest = (k, sub, v) => setF((p) => ({ ...p, [k]: { ...p[k], [sub]: v } }));
  const toggleDay = (d) => set('open_days', f.open_days.includes(d) ? f.open_days.filter((x) => x !== d) : [...f.open_days, d]);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await save({ ...f, open_hour: Number(f.open_hour), close_hour: Number(f.close_hour), coverage_target: Number(f.coverage_target) });
      toast(t('settings.saved'));
    } catch (err) { toast(errMsg(err, t('err.generic')), 'error'); } finally { setBusy(false); }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div><h2 className="text-2xl font-bold">{t('settings.title')}</h2></div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-1 text-lg font-bold">{t('settings.language')}</h3>
        <p className="mb-4 text-sm text-slate-500">{t('settings.languageHint')}</p>
        <LanguagePicker />
      </section>

      <form onSubmit={submit} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div><h3 className="text-lg font-bold">{t('settings.center')}</h3>{!canEdit && <p className="text-sm text-amber-600">{t('settings.adminOnly')}</p>}</div>
        <fieldset disabled={!canEdit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium">{t('settings.centerName')}<input required className={input} value={f.center_name} onChange={(e) => set('center_name', e.target.value)} /></label>
            <label className="text-sm font-medium">{t('settings.zone')}<input className={input} value={f.zone} onChange={(e) => set('zone', e.target.value)} /></label>
            <label className="text-sm font-medium sm:col-span-2">{t('settings.address')}<input className={input} value={f.address} onChange={(e) => set('address', e.target.value)} /></label>
          </div>

          <div>
            <p className="text-sm font-medium">{t('settings.openDays')}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {DAYS.map((d) => (
                <button type="button" key={d} onClick={() => toggleDay(d)}
                  className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold ${f.open_days.includes(d) ? 'bg-pink-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                  {f.open_days.includes(d) && <Check size={12} />} {t(`day.${d}`)}
                </button>
              ))}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="text-sm font-medium">{t('settings.openHour')}<input type="number" min="0" max="23" className={input} value={f.open_hour} onChange={(e) => set('open_hour', e.target.value)} /></label>
            <label className="text-sm font-medium">{t('settings.closeHour')}<input type="number" min="1" max="24" className={input} value={f.close_hour} onChange={(e) => set('close_hour', e.target.value)} /></label>
            <label className="text-sm font-medium">{t('settings.target')}<input type="number" min="1" max="100" className={input} value={f.coverage_target} onChange={(e) => set('coverage_target', e.target.value)} /></label>
          </div>

          {[['announcement', 'settings.announcement'], ['schedule', 'settings.hours']].map(([k, label]) => (
            <div key={k} className="rounded-xl bg-slate-50 p-4">
              <p className="mb-2 text-sm font-semibold">{t(label)}</p>
              <div className="grid gap-3 sm:grid-cols-3">
                <label className="text-xs font-medium sm:col-span-2">{t('settings.boxTitle')}<input className={input} value={f[k].title} onChange={(e) => nest(k, 'title', e.target.value)} /></label>
                <label className="text-xs font-medium">{t('settings.boxTag')}<input className={input} value={f[k].tag} onChange={(e) => nest(k, 'tag', e.target.value)} /></label>
                <label className="text-xs font-medium sm:col-span-3">{t('settings.boxText')}<textarea rows={2} className={input} value={f[k].text} onChange={(e) => nest(k, 'text', e.target.value)} /></label>
              </div>
            </div>
          ))}

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium">{t('settings.workerName')}<input className={input} value={f.worker.name} onChange={(e) => nest('worker', 'name', e.target.value)} /></label>
            <label className="text-sm font-medium">{t('settings.workerContact')}<input className={input} value={f.worker.contact} onChange={(e) => nest('worker', 'contact', e.target.value)} /></label>
          </div>
        </fieldset>
        {canEdit && <button disabled={busy} className="rounded-lg bg-pink-600 px-6 py-2.5 font-semibold text-white hover:bg-pink-700 disabled:opacity-60">{t('common.saveChanges')}</button>}
      </form>
    </div>
  );
}