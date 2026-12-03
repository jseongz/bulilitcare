import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BadgeCheck, XCircle } from 'lucide-react';
import api from '../services/api';
import { useI18n } from '../i18n/I18nContext';
import { fmtDate } from '../utils';

// Public page opened by scanning the QR code. Shows limited details only.
export default function Verify() {
  const { token } = useParams();
  const { t } = useI18n();
  const [d, setD] = useState(null);
  const [bad, setBad] = useState(false);
  useEffect(() => { api.get(`/public/verify/${token}`).then((r) => setD(r.data)).catch(() => setBad(true)); }, [token]);
  const pct = d && d.expected ? Math.min(100, Math.round((d.given / d.expected) * 100)) : 100;
  return (
    <div className="flex min-h-screen items-center justify-center bg-pink-50 p-4">
      <div className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-xl">
        <img src="/logo.png" alt="" className="mx-auto h-16 object-contain" />
        <h1 className="mt-2 text-lg font-extrabold text-pink-800">{t('v.title')}</h1>
        {bad && <><XCircle className="mx-auto mt-5 text-red-400" size={48} /><p className="mt-2 font-semibold text-red-500">{t('v.invalid')}</p></>}
        {d && <>
          <BadgeCheck className="mx-auto mt-5 text-pink-500" size={48} /><p className="mt-2 font-bold text-pink-700">{t('v.valid')}</p><p className="text-xs text-slate-400">{d.center}</p>
          <div className="mt-5 space-y-3 rounded-2xl bg-pink-50 p-4 text-left text-sm">
            <p><span className="text-slate-400">{t('dr.child')}:</span> <b>{d.initials}</b> · {t('v.age')} {d.age_months} {t('v.months')}</p>
            <div><p className="mb-1 flex justify-between"><span className="text-slate-400">{t('v.progress')}</span><b>{d.given}/{d.expected}</b></p><div className="h-2.5 overflow-hidden rounded-full bg-white"><div className="h-full rounded-full bg-pink-500" style={{ width: `${pct}%` }} /></div></div>
            <p><span className="text-slate-400">{t('v.overdue')}:</span> <b className={d.overdue ? 'text-red-500' : 'text-pink-700'}>{d.overdue}</b></p>
            <p><span className="text-slate-400">{t('v.last')}:</span> <b>{d.last_given ? fmtDate(d.last_given) : '—'}</b></p>
          </div><p className="mt-3 text-[11px] text-slate-400">{t('v.note')}</p></>}
        <Link to="/" className="mt-5 inline-block text-sm font-semibold text-pink-600">← {t('x.back')}</Link>
      </div>
    </div>
  );
}