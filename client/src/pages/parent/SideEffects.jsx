import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, AlertTriangle, Trash2, Phone } from 'lucide-react';
import api from '../../services/api';
import { useParent } from '../../context/ParentContext';
import { useSettings } from '../../context/SettingsContext';
import { useI18n } from '../../i18n/I18nContext';
import { errMsg } from '../../utils';

// General guidance only. Please have your health worker review this content before use.
const BASE = {
  en: { normal: ['Mild fever (around 37.5 to 38.4 °C) within 1 to 2 days', 'Redness, warmth or tenderness where the shot was given', 'Fussiness, sleepiness or slightly less appetite'],
    home: ['Place a clean, cool, damp cloth on the area for 10 to 15 minutes', 'Give extra fluids or keep breastfeeding', 'Give fever medicine only as advised by your health worker'],
    warn: ['Fever of 39 °C or higher, or fever lasting more than 3 days', 'Crying non-stop for more than 3 hours', 'Difficulty breathing, swelling of the face or lips, or seizures'] },
  tl: { normal: ['Bahagyang lagnat (mga 37.5 hanggang 38.4 °C) sa loob ng 1 hanggang 2 araw', 'Pamumula, init o pananakit kung saan tinurukan', 'Pagkairita, antok, o bahagyang pagbaba ng gana kumain'],
    home: ['Maglagay ng malinis at malamig na basang tela sa lugar ng turok ng 10 hanggang 15 minuto', 'Painumin nang mas madalas o ituloy ang pagpapasuso', 'Magbigay lang ng gamot sa lagnat ayon sa payo ng health worker'],
    warn: ['Lagnat na 39 °C pataas, o lagnat na higit 3 araw', 'Walang tigil na pag-iyak nang higit 3 oras', 'Hirap huminga, pamamaga ng mukha o labi, o kombulsyon'] }
};
const EXTRA = {
  bcg: { en: ['A small bump, then a small sore or scab at the injection site is expected and may last a few weeks. Keep it clean and dry.'], tl: ['Normal ang maliit na bukol, tapos maliit na sugat o langib sa tinurukan na maaaring tumagal ng ilang linggo. Panatilihing malinis at tuyo.'] },
  mmr: { en: ['A mild rash or fever about 5 to 12 days after the shot can happen.'], tl: ['Maaaring magkaroon ng bahagyang pantal o lagnat mga 5 hanggang 12 araw pagkatapos ng bakuna.'] }
};
const key = (n = '') => (/bcg/i.test(n) ? 'bcg' : /mmr|measles/i.test(n) ? 'mmr' : null);

export default function SideEffects() {
  const { t, lang } = useI18n();
  const { list, child, setSelectedId, schedule } = useParent();
  const { settings } = useSettings();
  const received = schedule.filter((s) => s.status === 'given');
  const tabs = (received.length ? received : schedule).slice(0, 12);
  const [tab, setTab] = useState(tabs[0]?.name || '');
  const [logs, setLogs] = useState([]);
  const [f, setF] = useState({ temperature: '', symptoms: '', care_notes: '' });
  const [msg, setMsg] = useState(null);
  const g = BASE[lang] || BASE.en;
  const extra = EXTRA[key(tab)]?.[lang] || [];
  const load = useCallback(() => api.get('/symptoms', { params: { child_id: child.id } }).then((r) => setLogs(r.data.logs)), [child.id]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (!tabs.find((x) => x.name === tab)) setTab(tabs[0]?.name || ''); }, [child.id, schedule.length]); // eslint-disable-line

  async function save(e) {
    e.preventDefault();
    try { await api.post('/symptoms', { ...f, child_id: child.id, vaccine_name: tab }); setF({ temperature: '', symptoms: '', care_notes: '' }); setMsg(null); load(); }
    catch (err) { setMsg(errMsg(err, t('err.generic'))); }
  }
  const inp = 'mt-1 w-full rounded-xl border border-pink-200 bg-white p-2.5 text-sm outline-none focus:border-pink-500';

  return (
    <div className="space-y-4">
      <section className="rounded-2xl bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold">{t('se.title')}</h2>
        <p className="mb-3 text-xs text-slate-400">{t('se.pick')}</p>
        <div className="mb-4 flex flex-wrap gap-2">{tabs.map((v) => <button key={v.id} onClick={() => setTab(v.name)} className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${tab === v.name ? 'border-pink-500 bg-pink-500 text-white' : 'border-pink-200 bg-white text-pink-700'}`}>{v.name}</button>)}</div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-pink-200 bg-pink-50/60 p-4"><h3 className="mb-2 flex items-center gap-2 font-bold text-pink-800"><CheckCircle2 size={18} /> {t('se.normal')}</h3>
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-600">{[...g.normal, ...extra].map((x) => <li key={x}>{x}</li>)}</ul>
            <ul className="mt-3 list-disc space-y-1 border-t border-pink-200 pl-5 pt-3 text-xs text-slate-500">{g.home.map((x) => <li key={x}>{x}</li>)}</ul></div>
          <div className="rounded-2xl border border-red-200 bg-red-50/70 p-4"><h3 className="mb-2 flex items-center gap-2 font-bold text-red-700"><AlertTriangle size={18} /> {t('se.warn')}</h3>
            <ul className="list-disc space-y-1.5 pl-5 text-sm font-medium text-red-900">{g.warn.map((x) => <li key={x}>{x}</li>)}</ul>
            <a href={`tel:${settings.worker.contact.replace(/[^0-9+]/g, '')}`} className="mt-3 flex items-center gap-2 rounded-xl bg-white p-3 text-xs font-semibold text-red-700"><Phone size={14} /> {t('se.hotline')}: {settings.worker.name} · {settings.worker.contact}</a></div>
        </div>
        <p className="mt-3 text-[11px] text-slate-400">{t('se.note')}</p>
      </section>

      <div className="grid gap-4 md:grid-cols-5">
        <form onSubmit={save} className="h-fit rounded-2xl bg-white p-5 shadow-sm md:col-span-2">
          <h3 className="mb-3 font-bold">{t('se.log')}</h3>
          {msg && <p role="alert" className="mb-3 rounded-lg bg-red-50 p-2 text-sm text-red-600">{msg}</p>}
          <label className="mb-3 block text-sm font-medium">{t('x.child')}<select className={inp} value={child.id} onChange={(e) => setSelectedId(Number(e.target.value))}>{list.map((c) => <option key={c.id} value={c.id}>{c.first_name}</option>)}</select></label>
          <label className="mb-3 block text-sm font-medium">{t('se.vaccine')}<input className={inp} value={tab} onChange={(e) => setTab(e.target.value)} /></label>
          <label className="mb-3 block text-sm font-medium">{t('se.temp')}<input type="number" step="0.1" min="30" max="45" className={inp} value={f.temperature} onChange={(e) => setF({ ...f, temperature: e.target.value })} /></label>
          <label className="mb-3 block text-sm font-medium">{t('se.symptoms')}<input maxLength="250" className={inp} value={f.symptoms} onChange={(e) => setF({ ...f, symptoms: e.target.value })} /></label>
          <label className="mb-4 block text-sm font-medium">{t('se.care')}<textarea rows="2" maxLength="250" className={inp} value={f.care_notes} onChange={(e) => setF({ ...f, care_notes: e.target.value })} /></label>
          <button className="w-full rounded-full bg-pink-500 py-3 font-semibold text-white">{t('se.save')}</button>
        </form>
        <section className="rounded-2xl bg-white p-5 shadow-sm md:col-span-3">
          <h3 className="mb-3 font-bold">{t('se.history')}</h3>
          <div className="space-y-3">{logs.map((l) => (
            <div key={l.id} className="rounded-xl border border-pink-100 bg-pink-50/40 p-3 text-sm">
              <div className="flex items-start justify-between gap-2"><div><b>{l.first_name}</b> <span className="text-pink-700">· {l.vaccine_name || '—'}</span><p className="text-xs text-slate-400">{new Date(l.created_at).toLocaleString()}</p></div>
                <div className="flex items-center gap-2">{l.temperature != null && <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${Number(l.temperature) >= 38.5 ? 'bg-red-100 text-red-600' : 'bg-amber-50 text-amber-700'}`}>{l.temperature}°C{Number(l.temperature) >= 38.5 ? ` · ${t('se.fever')}` : ''}</span>}
                  <button onClick={() => api.delete(`/symptoms/${l.id}`).then(load)} aria-label={t('common.delete')} className="text-slate-300 hover:text-red-500"><Trash2 size={14} /></button></div></div>
              {l.symptoms && <p className="mt-1 text-slate-600"><b>{t('se.symptoms')}:</b> {l.symptoms}</p>}{l.care_notes && <p className="text-xs text-slate-500"><b>{t('se.care')}:</b> {l.care_notes}</p>}
            </div>))}
            {!logs.length && <p className="text-center text-sm text-slate-400">{t('common.noResults')}</p>}</div>
        </section>
      </div>
    </div>
  );
}