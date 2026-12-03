import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../../services/api';
import { useParent } from '../../context/ParentContext';
import { useI18n } from '../../i18n/I18nContext';
import { fmtDate, errMsg, todayYMD } from '../../utils';

export const apptColor = { pending: 'bg-amber-50 text-amber-700', approved: 'bg-pink-50 text-pink-700', rejected: 'bg-red-50 text-red-600', cancelled: 'bg-slate-100 text-slate-500', no_show: 'bg-red-50 text-red-600' };
const ymd = (y, m, d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

export default function ParentAppointments() {
  const { t, lang } = useI18n();
  const { list, child, setSelectedId, schedule } = useParent();
  const loc = lang === 'tl' ? 'fil-PH' : 'en-PH';
  const now = new Date();
  const [cursor, setCursor] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [slots, setSlots] = useState({});
  const [rows, setRows] = useState([]);
  const [date, setDate] = useState('');
  const [vaccineId, setVaccineId] = useState('');
  const [note, setNote] = useState('');
  const [msg, setMsg] = useState(null);
  const [resched, setResched] = useState(null);
  const [reason, setReason] = useState('');
  const [cancelId, setCancelId] = useState(null);
  const today = todayYMD();

  const loadSlots = useCallback(() => api.get('/slots', { params: { month: ymd(cursor.y, cursor.m, 1).slice(0, 7) } })
    .then((r) => setSlots(Object.fromEntries(r.data.slots.map((s) => [s.date, s])))), [cursor]);
  const loadRows = useCallback(() => api.get('/appointments').then((r) => setRows(r.data.appointments)), []);
  useEffect(() => { loadSlots(); }, [loadSlots]);
  useEffect(() => { loadRows(); }, [loadRows]);

  const open = schedule.filter((s) => s.status !== 'given');
  const first = new Date(cursor.y, cursor.m, 1).getDay();
  const days = new Date(cursor.y, cursor.m + 1, 0).getDate();
  const sel = slots[date];
  const monthLabel = new Date(cursor.y, cursor.m, 1).toLocaleDateString(loc, { month: 'long', year: 'numeric' });
  const move = (n) => { const d = new Date(cursor.y, cursor.m + n, 1); setCursor({ y: d.getFullYear(), m: d.getMonth() }); };

  async function send(e) {
    e.preventDefault();
    try {
      if (resched) {
        await api.post(`/appointments/${resched.id}/reschedule`, { new_date: date, reason });
        setMsg({ ok: true, text: t('r.done') }); setResched(null); setReason(''); setDate('');
      } else {
        await api.post('/appointments', { child_id: child.id, vaccine_id: vaccineId, preferred_date: date, note });
        setMsg({ ok: true, text: t('x.reqDone') }); setNote('');
      }
      loadSlots(); loadRows();
    } catch (err) { setMsg({ ok: false, text: errMsg(err, t('err.generic')) }); }
  }
  async function doCancel(a) {
    try { await api.post(`/appointments/${a.id}/cancel`, { reason }); setCancelId(null); setReason(''); loadSlots(); loadRows(); }
    catch (err) { setMsg({ ok: false, text: errMsg(err, t('err.generic')) }); }
  }
  const inp = 'mt-1 w-full rounded-xl border border-pink-200 bg-white p-2.5 text-sm outline-none focus:border-pink-500';

  function cell(d) {
    const key = ymd(cursor.y, cursor.m, d);
    const s = slots[key];
    const past = key < today;
    const left = s ? s.capacity - s.booked : 0;
    const full = s && left <= 0;
    const almost = s && !full && left / s.capacity <= 0.2;
    const usable = s && !full && !past;
    const tone = !s || past ? 'border-pink-50 bg-slate-50/60 text-slate-300' : full ? 'border-red-200 bg-red-50' : almost ? 'border-amber-200 bg-amber-50' : 'border-pink-200 bg-pink-50';
    return (
      <button key={d} type="button" disabled={!usable} onClick={() => { setDate(key); setMsg(null); }} aria-label={key}
        className={`min-h-[64px] rounded-xl border p-1.5 text-left text-xs sm:min-h-[78px] ${tone} ${date === key ? 'ring-2 ring-pink-500' : ''} ${usable ? 'hover:shadow' : 'cursor-default'}`}>
        <b className="text-sm">{d}</b>
        {s && !past && <span className={`mt-1 block rounded-md px-1 py-0.5 text-center text-[10px] font-bold ${full ? 'bg-red-100 text-red-600' : almost ? 'bg-amber-100 text-amber-700' : 'bg-pink-100 text-pink-700'}`}>{full ? t('s.full') : t('s.left', { n: left, c: s.capacity })}</span>}
        {!s && !past && <span className="mt-1 block text-center text-[9px]">{t('s.none')}</span>}
      </button>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded-2xl bg-white p-4 shadow-sm lg:col-span-2">
          <div className="mb-1 flex items-center justify-between">
            <h2 className="text-lg font-bold">{t('s.title')}</h2>
            <div className="flex items-center gap-1"><button onClick={() => move(-1)} aria-label="Previous month" className="rounded-lg p-1.5 hover:bg-pink-50"><ChevronLeft size={18} /></button>
              <span className="min-w-[8rem] text-center text-sm font-semibold">{monthLabel}</span><button onClick={() => move(1)} aria-label="Next month" className="rounded-lg p-1.5 hover:bg-pink-50"><ChevronRight size={18} /></button></div>
          </div>
          <p className="mb-3 text-xs text-slate-400">{t('s.sub')}</p>
          <div className="mb-2 flex flex-wrap gap-2 text-[10px] font-bold"><span className="rounded-full bg-pink-100 px-2 py-0.5 text-pink-700">● {t('s.avail')}</span><span className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-700">● {t('s.almost')}</span><span className="rounded-full bg-red-100 px-2 py-0.5 text-red-600">● {t('s.full')}</span></div>
          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold text-slate-400">{Array.from({ length: 7 }, (_, i) => <span key={i}>{new Date(2024, 0, 7 + i).toLocaleDateString(loc, { weekday: 'short' })}</span>)}</div>
          <div className="mt-1.5 grid grid-cols-7 gap-1.5">{Array.from({ length: first }, (_, i) => <span key={`b${i}`} />)}{Array.from({ length: days }, (_, i) => cell(i + 1))}</div>
        </section>

        <form onSubmit={send} className="h-fit rounded-2xl bg-white p-5 shadow-sm">
          <h3 className="mb-3 text-lg font-bold">{resched ? t('r.reschedule') : t('s.reserve')}</h3>
          {msg && <p className={`mb-3 rounded-lg p-3 text-sm ${msg.ok ? 'bg-pink-50 text-pink-700' : 'bg-red-50 text-red-600'}`}>{msg.text}</p>}
          {date ? (
            <div className="mb-3 rounded-xl bg-pink-50 p-3 text-sm"><p className="text-xs text-slate-500">{t('s.date')}</p><p className="font-bold">{fmtDate(date)}</p>
              <p className="mt-1 flex justify-between text-xs"><span>{t('s.capacity')}</span><b className="text-pink-700">{sel ? sel.capacity - sel.booked : 0} / {sel?.capacity}</b></p></div>
          ) : <p className="mb-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-400">{t('s.pickDay')}</p>}
          {resched && <div className="mb-3 rounded-xl bg-amber-50 p-3 text-xs text-amber-800"><b>{t('r.rescheduling')}:</b> {resched.vaccine} · {fmtDate(resched.preferred_date)}
            <button type="button" onClick={() => { setResched(null); setReason(''); }} className="ml-2 font-bold underline">{t('r.keep')}</button><p className="mt-1">{t('r.slotBack')}</p></div>}
          {resched ? <label className="mb-4 block text-sm font-medium">{t('r.reason')}<input required maxLength="250" className={inp} value={reason} onChange={(e) => setReason(e.target.value)} /></label> : <>
          <label className="mb-3 block text-sm font-medium">{t('x.child')}<select className={inp} value={child.id} onChange={(e) => setSelectedId(Number(e.target.value))}>{list.map((c) => <option key={c.id} value={c.id}>{c.first_name}</option>)}</select></label>
          <label className="mb-3 block text-sm font-medium">{t('x.vaccine')}<select required className={inp} value={vaccineId} onChange={(e) => setVaccineId(e.target.value)}><option value="">—</option>{open.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}</select></label>
          <label className="mb-4 block text-sm font-medium">{t('x.note')}<input className={inp} value={note} onChange={(e) => setNote(e.target.value)} /></label>
          </>}
          <button disabled={!date || (resched ? reason.trim().length < 3 : !vaccineId)} className="w-full rounded-full bg-pink-500 py-3 font-semibold text-white disabled:opacity-40">{t('s.confirm')}</button>
        </form>
      </div>

      <h3 className="text-sm font-bold">{t('x.myReq')}</h3>
      {rows.map((a) => (
        <div key={a.id} className="rounded-2xl bg-white p-4 shadow-sm">
          <div className="flex items-start justify-between gap-2"><div><p className="font-bold">{a.vaccine} <span className="text-xs font-normal text-slate-400">· {a.first_name}</span></p><p className="text-xs text-slate-500">{fmtDate(a.preferred_date)}</p></div>
            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${apptColor[a.status]}`}>{t(`x.${a.status}`)}</span></div>
          {a.staff_note && <p className="mt-2 rounded-lg bg-pink-50 p-2 text-xs text-slate-600">💬 {a.staff_note}</p>}
          {a.reason && <p className="mt-2 rounded-lg bg-slate-50 p-2 text-xs text-slate-500">📝 {a.reason}</p>}
          {a.rescheduled_from && <p className="mt-1 text-[11px] text-slate-400">{t('r.from')} {fmtDate(a.rescheduled_from)}</p>}
          {a.can_change ? (cancelId === a.id ? (
            <div className="mt-2 flex flex-wrap gap-2"><input autoFocus maxLength="250" value={reason} onChange={(e) => setReason(e.target.value)} placeholder={t('r.reason')} className="min-w-0 flex-1 rounded-lg border border-pink-200 p-2 text-xs" />
              <button disabled={reason.trim().length < 3} onClick={() => doCancel(a)} className="rounded-lg bg-red-500 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40">{t('r.confirmCancel')}</button>
              <button onClick={() => { setCancelId(null); setReason(''); }} className="text-xs text-slate-400">{t('r.keep')}</button></div>
          ) : (
            <div className="mt-2 flex gap-4 text-xs font-semibold">
              <button onClick={() => { setResched(a); setReason(''); setDate(''); setMsg(null); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="text-pink-600">{t('r.reschedule')}</button>
              <button onClick={() => { setCancelId(a.id); setReason(''); }} className="text-red-500">{t('r.cancel')}</button></div>
          )) : null}
        </div>))}
      {!rows.length && <p className="text-center text-sm text-slate-400">{t('common.noResults')}</p>}
    </div>
  );
}