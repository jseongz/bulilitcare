import { useCallback, useEffect, useState } from 'react';
import api from '../../services/api';
import { useI18n } from '../../i18n/I18nContext';
import { fmtDate, errMsg } from '../../utils';
import { apptColor } from '../parent/ParentAppointments';

export default function StaffAppointments() {
  const { t } = useI18n();
  const [rows, setRows] = useState([]); const [status, setStatus] = useState(''); const [q, setQ] = useState(''); const [err, setErr] = useState('');
  const load = useCallback(() => api.get('/appointments', { params: { status, q } }).then((r) => setRows(r.data.appointments)), [status, q]);
  useEffect(() => { const id = setTimeout(load, 250); return () => clearTimeout(id); }, [load]);
  const run = async (fn) => { setErr(''); try { await fn(); load(); } catch (e) { setErr(errMsg(e, t('err.generic'))); } };

  const decide = (a, s) => run(async () => {
    const staff_note = s === 'rejected' ? window.prompt(t('x.staffNote')) || '' : '';
    await api.patch(`/appointments/${a.id}`, { status: s, staff_note });
  });
  const noShow = (a) => window.confirm(t('r.noShowAsk')) && run(() => api.patch(`/appointments/${a.id}`, { status: 'no_show' }));
  const cancel = (a) => {
    const reason = window.prompt(t('r.cancelAsk'));
    if (reason && reason.trim().length >= 3) run(() => api.post(`/appointments/${a.id}/cancel`, { reason }));
  };
  const btn = 'rounded-md px-2.5 py-1 text-xs font-semibold';
  return (
    <div className="rounded-2xl border border-pink-100 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-lg font-bold">{t('x.appts')}</h2>
      {err && <p role="alert" className="mb-3 rounded-lg bg-red-50 p-2 text-sm text-red-600">{err}</p>}
      <div className="mb-4 flex flex-wrap gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('layout.search')} className="rounded-lg border border-pink-200 px-3 py-2 text-sm" />
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-lg border border-pink-200 px-3 py-2 text-sm"><option value="">{t('common.all')}</option>{Object.keys(apptColor).map((s) => <option key={s} value={s}>{t(`x.${s}`)}</option>)}</select>
      </div>
      <div className="overflow-x-auto"><table className="w-full text-left text-sm">
        <thead className="bg-pink-50 text-xs uppercase text-slate-500"><tr>{['x.child', 'x.parentName', 'x.vaccine', 'x.prefDate', 'vt.status', 'common.actions'].map((k) => <th key={k} className="p-3">{t(k)}</th>)}</tr></thead>
        <tbody>{rows.map((a) => {
          const closed = ['cancelled', 'no_show'].includes(a.status);
          return (
            <tr key={a.id} className="border-t border-pink-50 align-top">
              <td className="p-3 font-semibold">{a.first_name} {a.last_name}</td><td className="p-3">{a.parent_name}<br /><span className="text-xs text-slate-400">{a.phone}</span></td>
              <td className="p-3">{a.vaccine}</td>
              <td className="p-3">{fmtDate(a.preferred_date)}{a.rescheduled_from && <p className="text-[11px] text-slate-400">{t('r.from')} {fmtDate(a.rescheduled_from)}</p>}</td>
              <td className="p-3"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${apptColor[a.status]}`}>{t(`x.${a.status}`)}</span>{a.reason && <p className="mt-1 max-w-[12rem] text-xs text-slate-500">📝 {a.reason}</p>}</td>
              <td className="space-x-1 space-y-1 p-3">
                {!closed && a.status !== 'approved' && <button onClick={() => decide(a, 'approved')} className={`${btn} bg-pink-100 text-pink-700`}>{t('x.approve')}</button>}
                {!closed && a.status !== 'rejected' && <button onClick={() => decide(a, 'rejected')} className={`${btn} bg-red-100 text-red-700`}>{t('x.reject')}</button>}
                {a.can_no_show ? <button onClick={() => noShow(a)} className={`${btn} bg-amber-100 text-amber-800`}>{t('r.noShow')}</button> : null}
                {!closed && a.status !== 'rejected' && <button onClick={() => cancel(a)} className={`${btn} bg-slate-100 text-slate-700`}>{t('r.cancel')}</button>}
                <button onClick={() => window.confirm(t('common.delete') + '?') && run(() => api.delete(`/appointments/${a.id}`))} className={`${btn} bg-slate-100 text-slate-500`}>{t('common.delete')}</button>
              </td></tr>); })}
          {!rows.length && <tr><td colSpan="6" className="p-6 text-center text-slate-400">{t('common.noResults')}</td></tr>}</tbody></table></div>
    </div>
  );
}