import { useEffect, useState } from 'react';
import { Printer } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useParent } from '../../context/ParentContext';
import { useSettings } from '../../context/SettingsContext';
import { useI18n } from '../../i18n/I18nContext';
import { fmtDate, ageText, childCode } from '../../utils';

const badge = { given: ['dr.completed', 'bg-pink-100 text-pink-700'], overdue: ['dr.delayed', 'bg-amber-100 text-amber-700'], due_soon: ['dr.dueSoon', 'bg-sky-100 text-sky-700'], upcoming: ['dr.upcoming', 'bg-slate-100 text-slate-500'] };

export default function DigitalRecord() {
  const { t } = useI18n();
  const { user } = useAuth();
  const { list, child, setSelectedId, schedule } = useParent();
  const { settings } = useSettings();
  const [token, setToken] = useState('');
  useEffect(() => { setToken(''); api.get(`/public/token/${child.id}`).then((r) => setToken(r.data.token)).catch(() => {}); }, [child.id]);
  const url = `${window.location.origin}/verify/${token}`;

  return (
    <div className="space-y-4">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">{list.map((c) => <button key={c.id} onClick={() => setSelectedId(c.id)} className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${c.id === child.id ? 'border-pink-500 bg-pink-500 text-white' : 'border-pink-200 bg-white text-pink-700'}`}>{c.first_name} {c.last_name}</button>)}</div>
        <button onClick={() => window.print()} className="flex items-center gap-2 rounded-xl bg-pink-600 px-5 py-2.5 text-sm font-semibold text-white"><Printer size={16} /> {t('dr.print')}</button>
      </div>
      <div id="print-area" className="overflow-hidden rounded-3xl bg-white shadow-sm">
        <div className="flex items-center justify-between gap-4 bg-gradient-to-r from-pink-400 to-fuchsia-400 p-6 text-white">
          <div className="flex items-center gap-4"><img src="/logo.png" alt="" className="h-16 w-16 rounded-full bg-white object-contain p-1" />
            <div><p className="text-[11px] font-bold tracking-widest text-pink-100">BULILIT CARE</p><h2 className="text-xl font-extrabold md:text-2xl">{t('dr.title')}</h2><p className="text-xs text-pink-50">{settings.center_name} · {t('dr.verifyId')}: {childCode(child)}</p></div></div>
          <div className="shrink-0 rounded-xl bg-white p-2 text-center text-slate-700">{token ? <QRCodeSVG value={url} size={88} /> : <div className="h-[88px] w-[88px]" />}<p className="mt-1 text-[9px] font-bold">{t('dr.scan')}</p></div>
        </div>
        <div className="grid gap-4 border-b border-pink-100 bg-pink-50/50 p-5 text-sm sm:grid-cols-2">
          <div><p className="text-xs text-slate-400">{t('dr.child')}</p><p className="font-bold">{child.first_name} {child.last_name}</p></div>
          <div><p className="text-xs text-slate-400">{t('dr.dob')}</p><p className="font-bold">{fmtDate(child.birth_date)} <span className="font-normal text-slate-500">({ageText(child.birth_date, t)})</span></p></div>
          <div><p className="text-xs text-slate-400">{t('dr.guardian')}</p><p className="font-bold">{child.parent_name || user.name}</p></div>
          <div><p className="text-xs text-slate-400">{t('dr.address')}</p><p className="font-bold">{child.address || '—'}</p></div>
        </div>
        <div className="overflow-x-auto p-5"><table className="w-full text-left text-sm">
          <thead className="text-xs uppercase text-slate-400"><tr><th className="p-2">{t('dr.vaccine')}</th><th className="p-2">{t('dr.dose')}</th><th className="p-2">{t('dr.date')}</th><th className="p-2">{t('dr.status')}</th></tr></thead>
          <tbody>{schedule.map((s) => { const [k, cls] = badge[s.status] || badge.upcoming; return (
            <tr key={s.id} className="border-t border-pink-50"><td className="p-2 font-semibold">{s.name}</td><td className="p-2 text-slate-500">{s.age_label}</td>
              <td className="p-2">{fmtDate(s.given?.date_given || s.due_date)}</td><td className="p-2"><span className={`rounded-full px-2 py-0.5 text-xs font-bold ${cls}`}>{t(k)}</span></td></tr>); })}</tbody></table></div>
        <p className="border-t border-pink-100 p-4 text-xs text-slate-400">{t('dr.valid')}</p>
      </div>
    </div>
  );
}