import { useI18n } from '../i18n/I18nContext';
import { useSettings } from '../context/SettingsContext';
import StatusBadge from './StatusBadge';
import { ageText, childCode, fmtDate } from '../utils';

// Printable child health & vaccination card (used by parents and by "Batch Offline Cards")
export default function HealthCard({ child, schedule, growth }) {
  const { t } = useI18n();
  const { settings } = useSettings();
  return (
    <div className="print-break rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <div className="mb-4 border-b border-slate-200 pb-4 text-center">
        <p className="text-xs uppercase tracking-widest text-slate-400">{settings.center_name}</p>
        <h2 className="text-2xl font-bold">{t('card.title')}</h2>
        <p className="font-mono text-xs text-slate-400">{childCode(child)}</p>
      </div>
      <div className="mb-5 grid grid-cols-2 gap-2 text-sm">
        <p><b>{t('card.name')}:</b> {child.first_name} {child.last_name}</p>
        <p><b>{t('card.sex')}:</b> {t(`sex.${child.sex}`)}</p>
        <p><b>{t('card.birth')}:</b> {fmtDate(child.birth_date)}</p>
        <p><b>{t('card.age')}:</b> {ageText(child.birth_date, t)}</p>
        <p><b>{t('card.parent')}:</b> {child.parent_name}</p>
        <p><b>{t('card.address')}:</b> {child.address || '—'}</p>
      </div>

      <h3 className="mb-2 font-bold">{t('card.vaccines')}</h3>
      <table className="mb-6 w-full text-left text-xs">
        <thead><tr className="border-b border-slate-300">
          <th className="py-2">{t('vt.vaccine')}</th><th>{t('vt.targetAge')}</th><th>{t('vt.date')}</th><th>{t('vt.worker')}</th><th>{t('vt.status')}</th>
        </tr></thead>
        <tbody>
          {schedule.map((v) => (
            <tr key={v.id} className="border-b border-slate-100">
              <td className="py-1.5 font-medium">{v.name}</td><td>{v.age_label}</td>
              <td>{fmtDate(v.given ? v.given.date_given : v.due_date)}</td>
              <td>{v.given?.given_by_name || '—'}</td><td><StatusBadge value={v.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3 className="mb-2 font-bold">{t('card.growth')}</h3>
      <table className="w-full text-left text-xs">
        <thead><tr className="border-b border-slate-300">
          <th className="py-2">{t('growth.date')}</th><th>{t('growth.ageMonths')}</th><th>{t('growth.weight')} (kg)</th><th>{t('growth.height')} (cm)</th>
        </tr></thead>
        <tbody>
          {growth.map((r) => (
            <tr key={r.id} className="border-b border-slate-100">
              <td className="py-1.5">{fmtDate(r.record_date)}</td><td>{r.age_months}</td><td>{r.weight_kg}</td><td>{r.height_cm}</td>
            </tr>
          ))}
          {!growth.length && <tr><td colSpan="4" className="py-3 text-slate-400">{t('chart.empty')}</td></tr>}
        </tbody>
      </table>
      <p className="mt-6 text-[10px] text-slate-400">{t('card.printed', { date: fmtDate(new Date().toISOString()) })} · Bulilit Care</p>
    </div>
  );
}
