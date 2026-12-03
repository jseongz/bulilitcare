import { Bell } from 'lucide-react';
import { useParent } from '../../context/ParentContext';
import { useI18n } from '../../i18n/I18nContext';
import { fmtDate } from '../../utils';

export default function Reminders() {
  const { t } = useI18n();
  const { notifications, markRead } = useParent();
  return (
    <div className="max-w-2xl space-y-3">
      <h2 className="text-xl font-bold">{t('pnav.reminders')}</h2>
      {!notifications.length && <p className="rounded-2xl bg-white p-6 text-slate-400 shadow-sm">{t('p.noReminders')}</p>}
      {notifications.map((n) => (
        <div key={n.id} className={`flex items-start gap-3 rounded-2xl border p-4 shadow-sm ${n.is_read ? 'border-slate-200 bg-white' : 'border-amber-200 bg-amber-50'}`}>
          <Bell size={18} className={n.kind === 'overdue' ? 'text-red-500' : 'text-amber-500'} />
          <div className="flex-1"><p className="text-sm">{n.message}</p><p className="mt-1 text-xs text-slate-400">{fmtDate(n.created_at)} · SMS: {t(`sms.${n.sms_status}`)}</p></div>
          {!n.is_read && <button onClick={() => markRead(n.id)} className="text-xs font-semibold text-pink-600 hover:underline">{t('p.markRead')}</button>}
        </div>
      ))}
    </div>
  );
}
