import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, Pencil, Trash2, Printer, Download, Eye } from 'lucide-react';
import api from '../../services/api';
import { useI18n } from '../../i18n/I18nContext';
import { useToast } from '../../components/Toast';
import StatusBadge from '../../components/StatusBadge';
import ChildFormModal from '../../components/ChildFormModal';
import { ageText, childCode, downloadCSV, errMsg, fmtDate, vaxState } from '../../utils';

export default function Children() {
  const { t } = useI18n();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const [filter, setFilter] = useState('all');
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(params.get('add') ? { child: null } : null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/children', { params: { search: q } });
      setChildren(data.children);
    } catch (e) { toast(errMsg(e, t('err.generic')), 'error'); } finally { setLoading(false); }
  }, [q]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [load]);

  const rows = children.filter((c) => filter === 'all' || vaxState(c) === filter);

  async function remove(c) {
    if (!window.confirm(t('child.confirmDelete', { name: `${c.first_name} ${c.last_name}` }))) return;
    try { await api.delete(`/children/${c.id}`); toast(t('child.deleted')); load(); }
    catch (e) { toast(errMsg(e, t('err.generic')), 'error'); }
  }

  function exportCsv() {
    downloadCSV('bulilit-care-masterlist.csv', [
      [t('child.id'), t('child.firstName'), t('child.lastName'), t('child.birthDate'), t('child.sex'), t('child.parentName'), t('parents.phone'), t('child.zone'), t('child.lastWeight'), t('child.vaccines'), t('child.vaxStatus')],
      ...rows.map((c) => [childCode(c), c.first_name, c.last_name, c.birth_date, t(`sex.${c.sex}`), c.parent_name, c.parent_phone || '', c.address || '', c.latest_weight ?? '', `${c.given}/${c.total}`, t(`vax.${vaxState(c)}`)])
    ]);
  }

  return (
    <div>
      <div className="no-print mb-5 flex flex-wrap items-end justify-between gap-3">
        <div><h2 className="text-2xl font-bold">{t('child.title')}</h2><p className="text-sm text-slate-500">{t('child.subtitle')}</p></div>
        <div className="flex flex-wrap gap-2">
          <button onClick={exportCsv} className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50"><Download size={15} /> {t('common.exportCsv')}</button>
          <button onClick={() => window.print()} className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50"><Printer size={15} /> {t('common.print')}</button>
          <button onClick={() => setModal({ child: null })} className="flex items-center gap-2 rounded-lg bg-pink-600 px-4 py-2 text-sm font-semibold text-white hover:bg-pink-700"><Plus size={15} /> {t('child.add')}</button>
        </div>
      </div>

      <div className="no-print mb-4 flex flex-wrap gap-3">
        <input value={q} onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {})} placeholder={t('child.searchPlaceholder')} aria-label={t('child.searchPlaceholder')}
          className="w-full max-w-sm rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-pink-500" />
        <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label={t('child.vaxStatus')} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm">
          <option value="all">{t('common.all')}</option><option value="full">{t('vax.full')}</option><option value="ongoing">{t('vax.ongoing')}</option><option value="overdue">{t('vax.overdue')}</option>
        </select>
      </div>

      <div id="print-area" className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="hidden p-4 print:block"><h2 className="text-xl font-bold">{t('child.title')}</h2><p className="text-xs">{fmtDate(new Date().toISOString())}</p></div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead><tr className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
              <th className="p-4 font-semibold">{t('child.idName')}</th><th className="p-4 font-semibold">{t('child.ageSex')}</th><th className="p-4 font-semibold">{t('child.parentName')}</th>
              <th className="p-4 font-semibold">{t('child.zone')}</th><th className="p-4 font-semibold">{t('child.lastWeight')}</th><th className="p-4 font-semibold">{t('child.vaccines')}</th>
              <th className="p-4 text-center font-semibold">{t('child.vaxStatus')}</th><th className="no-print p-4 text-center font-semibold">{t('common.actions')}</th>
            </tr></thead>
            <tbody>
              {loading && <tr><td colSpan="8" className="p-6">{t('common.loading')}</td></tr>}
              {!loading && rows.length === 0 && <tr><td colSpan="8" className="p-6 text-center text-slate-400">{t('common.noResults')}</td></tr>}
              {!loading && rows.map((c) => (
                <tr key={c.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="p-4"><Link to={`/children/${c.id}`} className="font-semibold hover:text-pink-700 hover:underline">{c.first_name} {c.last_name}</Link><p className="font-mono text-[11px] text-slate-400">{childCode(c)}</p></td>
                  <td className="p-4">{ageText(c.birth_date, t)} ({t(`sex.${c.sex}`)})</td>
                  <td className="p-4">{c.parent_name}<p className="text-xs text-slate-400">{c.parent_phone || t('common.noPhone')}</p></td>
                  <td className="p-4">{c.address || '—'}</td>
                  <td className="p-4 font-semibold">{c.latest_weight ? `${c.latest_weight} kg` : '—'}</td>
                  <td className="p-4">{c.given}/{c.total}</td>
                  <td className="p-4 text-center"><StatusBadge kind="vax" value={vaxState(c)} /></td>
                  <td className="no-print p-4"><div className="flex justify-center gap-2">
                    <Link to={`/children/${c.id}`} aria-label={t('common.view')} title={t('common.view')} className="rounded-md bg-slate-100 p-2 text-slate-700"><Eye size={15} /></Link>
                    <button onClick={() => setModal({ child: c })} aria-label={t('common.edit')} title={t('common.edit')} className="rounded-md bg-blue-100 p-2 text-blue-700"><Pencil size={15} /></button>
                    <button onClick={() => remove(c)} aria-label={t('common.delete')} title={t('common.delete')} className="rounded-md bg-red-100 p-2 text-red-700"><Trash2 size={15} /></button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <p className="no-print mt-3 text-sm text-slate-500">{t('common.total', { n: rows.length })}</p>

      {modal && <ChildFormModal child={modal.child} onClose={() => { setModal(null); if (params.get('add')) setParams(q ? { q } : {}); }} onSaved={load} />}
    </div>
  );
}
