import { useEffect, useState } from 'react';
import { Printer, Eye } from 'lucide-react';
import api from '../../services/api';
import { useI18n } from '../../i18n/I18nContext';
import { useToast } from '../../components/Toast';
import HealthCard from '../../components/HealthCard';
import { ageText, childCode, errMsg } from '../../utils';

export default function Cards() {
  const { t } = useI18n();
  const toast = useToast();
  const [children, setChildren] = useState([]);
  const [search, setSearch] = useState('');
  const [picked, setPicked] = useState(new Set());
  const [cards, setCards] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => { api.get('/children').then((r) => setChildren(r.data.children)).catch((e) => toast(errMsg(e, t('err.generic')), 'error')); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const shown = children.filter((c) => `${c.first_name} ${c.last_name} ${c.address || ''}`.toLowerCase().includes(search.toLowerCase()));
  const toggle = (id) => setPicked((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const selectShown = () => setPicked(new Set([...picked, ...shown.map((c) => c.id)]));

  async function preview() {
    if (!picked.size) return toast(t('cards.none'), 'warning');
    setBusy(true);
    try {
      const { data } = await api.get('/reports/cards', { params: { ids: [...picked].join(',') } });
      setCards(data.cards);
      toast(t('cards.ready', { n: data.cards.length }), 'info');
    } catch (e) { toast(errMsg(e, t('err.generic')), 'error'); } finally { setBusy(false); }
  }

  return (
    <div className="space-y-4">
      <div className="no-print flex flex-wrap items-end justify-between gap-3">
        <div><h2 className="text-2xl font-bold">{t('cards.title')}</h2><p className="text-sm text-slate-500">{t('cards.subtitle')}</p></div>
        <div className="flex gap-2">
          <button onClick={preview} disabled={busy} className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50 disabled:opacity-60"><Eye size={15} /> {t('cards.preview', { n: picked.size })}</button>
          <button onClick={() => (cards.length ? window.print() : toast(t('cards.previewFirst'), 'warning'))} className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"><Printer size={15} /> {t('cards.print')}</button>
        </div>
      </div>

      <div className="no-print rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-4">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('child.searchPlaceholder')} aria-label={t('child.searchPlaceholder')} className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none" />
          <button onClick={selectShown} className="text-sm font-semibold text-pink-700 hover:underline">{t('cards.selectAll')}</button>
          <button onClick={() => { setPicked(new Set()); setCards([]); }} className="text-sm font-semibold text-slate-500 hover:underline">{t('cards.clear')}</button>
          <span className="ml-auto text-sm text-slate-500">{t('cards.selected', { n: picked.size })}</span>
        </div>
        <ul className="max-h-72 divide-y divide-slate-100 overflow-y-auto">
          {shown.length === 0 && <li className="p-6 text-center text-sm text-slate-400">{t('common.noResults')}</li>}
          {shown.map((c) => (
            <li key={c.id}>
              <label className="flex cursor-pointer items-center gap-3 px-4 py-3 text-sm hover:bg-slate-50">
                <input type="checkbox" checked={picked.has(c.id)} onChange={() => toggle(c.id)} className="h-4 w-4 accent-pink-600" />
                <span className="font-semibold">{c.first_name} {c.last_name}</span>
                <span className="font-mono text-[11px] text-slate-400">{childCode(c)}</span>
                <span className="ml-auto text-xs text-slate-500">{ageText(c.birth_date, t)} · {c.address || '—'}</span>
              </label>
            </li>
          ))}
        </ul>
      </div>

      <div id="print-area" className="space-y-6">
        {cards.map((c) => <HealthCard key={c.child.id} child={c.child} schedule={c.schedule} growth={c.growth} />)}
      </div>
    </div>
  );
}
