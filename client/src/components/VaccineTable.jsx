import { useState } from 'react';
import { Info, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import StatusBadge from './StatusBadge';
import { fmtDate, todayYMD } from '../utils';

// staff=false -> parent view (read-only, "View" opens details)
// staff=true  -> health worker can mark a dose as given / undo
export default function VaccineTable({ schedule, staff = false, onGive, onUndo, filter = '' }) {
  const { t } = useI18n();
  const [detail, setDetail] = useState(null);
  const [dates, setDates] = useState({});
  const rows = schedule.filter((v) => v.name.toLowerCase().includes(filter.toLowerCase()));

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
              <th className="p-4 font-semibold">{t('vt.vaccine')}</th>
              <th className="p-4 font-semibold">{t('vt.targetAge')}</th>
              <th className="p-4 font-semibold">{t('vt.date')}</th>
              <th className="p-4 font-semibold">{t('vt.worker')}</th>
              <th className="p-4 font-semibold">{t('vt.status')}</th>
              <th className="p-4 text-center font-semibold">{t(staff ? 'vt.action' : 'vt.details')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan="6" className="p-6 text-center text-slate-400">{t('common.noResults')}</td></tr>}
            {rows.map((v) => (
              <tr key={v.id} className="border-t border-slate-100">
                <td className="p-4 font-semibold">{v.name}</td>
                <td className="p-4 text-slate-500">{v.age_label}</td>
                <td className="p-4 text-slate-600">{fmtDate(v.given ? v.given.date_given : v.due_date)}</td>
                <td className="p-4 text-slate-500">
                  {v.given ? v.given.given_by_name || '—' : v.status === 'overdue' ? t('vt.pending') : t('vt.scheduled')}
                </td>
                <td className="p-4"><StatusBadge value={v.status} /></td>
                <td className="p-4 text-center">
                  {staff ? (
                    v.given ? (
                      <button onClick={() => onUndo(v.given.id)} className="text-xs font-semibold text-red-600 hover:underline">{t('vt.undo')}</button>
                    ) : (
                      <div className="flex items-center justify-center gap-2">
                        <input
                          type="date" max={todayYMD()} aria-label={t('vt.date')}
                          value={dates[v.id] || todayYMD()}
                          onChange={(e) => setDates({ ...dates, [v.id]: e.target.value })}
                          className="rounded-md border border-slate-300 px-2 py-1 text-xs"
                        />
                        <button onClick={() => onGive(v.id, dates[v.id] || todayYMD())}
                          className="rounded-md bg-pink-600 px-3 py-1 text-xs font-semibold text-white hover:bg-pink-700">
                          {t('vt.markGiven')}
                        </button>
                      </div>
                    )
                  ) : (
                    <button onClick={() => setDetail(v)} className="inline-flex items-center gap-1 text-xs font-semibold text-pink-600 hover:underline">
                      <Info size={14} /> {t('vt.view')}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setDetail(null)}>
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-start justify-between">
              <h3 className="text-lg font-bold">{detail.name}</h3>
              <button onClick={() => setDetail(null)} aria-label="Close"><X size={18} /></button>
            </div>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-slate-500">{t('vt.targetAge')}</dt><dd className="font-medium">{detail.age_label}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">{t('vt.scheduledDate')}</dt><dd className="font-medium">{fmtDate(detail.due_date)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">{t('vt.status')}</dt><dd><StatusBadge value={detail.status} /></dd></div>
              {detail.given && (
                <>
                  <div className="flex justify-between"><dt className="text-slate-500">{t('vt.dateGiven')}</dt><dd className="font-medium">{fmtDate(detail.given.date_given)}</dd></div>
                  <div className="flex justify-between"><dt className="text-slate-500">{t('vt.worker')}</dt><dd className="font-medium">{detail.given.given_by_name || '—'}</dd></div>
                  {detail.given.remarks && <div><dt className="text-slate-500">{t('vt.remarks')}</dt><dd className="font-medium">{detail.given.remarks}</dd></div>}
                </>
              )}
            </dl>
            {detail.status === 'overdue' && <p className="mt-4 rounded-lg bg-red-50 p-3 text-xs text-red-600">{t('vt.overdueNote')}</p>}
          </div>
        </div>
      )}
    </>
  );
}
