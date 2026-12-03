import { Check, Send } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import StatusBadge from './StatusBadge';
import { fmtDate } from '../utils';

export default function DueTable({ items, actions }) {
  const { t } = useI18n();
  const { sendSms, markDone, busy } = actions;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[820px] text-left text-sm">
        <thead>
          <tr className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
            <th className="p-4 font-semibold">{t('due.child')}</th>
            <th className="p-4 font-semibold">{t('due.vaccine')}</th>
            <th className="p-4 font-semibold">{t('due.target')}</th>
            <th className="p-4 font-semibold">{t('due.contact')}</th>
            <th className="p-4 font-semibold">{t('vt.status')}</th>
            <th className="no-print p-4 text-center font-semibold">{t('due.quick')}</th>
          </tr>
        </thead>
        <tbody>
          {items.length === 0 && <tr><td colSpan="6" className="p-6 text-center text-slate-400">{t('due.empty')}</td></tr>}
          {items.map((i) => {
            const key = `${i.child_id}-${i.vaccine_id}`;
            return (
              <tr key={key} className="border-t border-slate-100">
                <td className="p-4"><p className="font-semibold">{i.child_name}</p><p className="text-xs text-slate-400">{t('due.parent')}: {i.parent_name}</p></td>
                <td className="p-4 font-semibold text-pink-700">{i.vaccine_name}</td>
                <td className="p-4">{fmtDate(i.due_date)}</td>
                <td className="p-4 font-mono text-xs">{i.parent_phone || '—'}</td>
                <td className="p-4">
                  <StatusBadge value={i.status} />
                  {i.last_reminder && <p className="mt-1 text-[11px] text-slate-400">{t('due.lastSms', { date: fmtDate(i.last_reminder) })}</p>}
                </td>
                <td className="no-print p-4">
                  <div className="flex items-center justify-center gap-2">
                    <button onClick={() => sendSms(i)} disabled={busy === `sms-${key}`}
                      className="flex items-center gap-1 rounded-md bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 hover:bg-sky-100 disabled:opacity-50">
                      <Send size={12} /> {t('due.sms')}
                    </button>
                    <button onClick={() => markDone(i)} disabled={busy === `done-${key}`}
                      className="flex items-center gap-1 rounded-md bg-pink-50 px-3 py-1.5 text-xs font-semibold text-pink-700 hover:bg-pink-100 disabled:opacity-50">
                      <Check size={12} /> {t('due.done')}
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
