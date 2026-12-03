import { useSettings } from '../../context/SettingsContext';
import { useI18n } from '../../i18n/I18nContext';

export default function HealthCenterInfo() {
  const { t } = useI18n();
  const { settings: s, isOpenNow } = useSettings();
  const open = isOpenNow();
  return (
    <div className="max-w-xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-bold">{s.center_name}</h2>
      <p className="text-sm text-slate-500">{s.address}</p>
      <p className="text-sm">{t('p.today')}: <b className={open ? 'text-pink-600' : 'text-slate-500'}>{t(open ? 'layout.open' : 'layout.closed')}</b> ({s.open_days.map((d) => t(`day.${d}`)).join(', ')} · {s.open_hour}:00 – {s.close_hour}:00)</p>
      {s.schedule.title && <div className="rounded-xl bg-slate-50 p-4 text-sm"><b>{s.schedule.title}</b><p className="mt-1 text-slate-600">{s.schedule.text}</p></div>}
      {s.announcement.title && <div className="rounded-xl bg-amber-50 p-4 text-sm"><b>{s.announcement.title}</b><p className="mt-1 text-slate-600">{s.announcement.text}</p></div>}
      <div className="rounded-xl bg-sky-50 p-4 text-sm"><b>{s.worker.name}</b><p className="mt-1 text-slate-600">{t('p.contact')}: {s.worker.contact}</p></div>
    </div>
  );
}
