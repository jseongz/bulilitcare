import { useCallback, useEffect, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import { Send, Printer, Download } from 'lucide-react';
import api from '../../services/api';
import { useI18n } from '../../i18n/I18nContext';
import { useToast } from '../../components/Toast';
import DueTable from '../../components/DueTable';
import useDueActions from '../../hooks/useDueActions';
import { downloadCSV, errMsg, fmtDate } from '../../utils';

export default function DueOverdue() {
  const { t } = useI18n();
  const toast = useToast();
  const { refreshDue } = useOutletContext();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'log' ? 'log' : 'due';
  const [items, setItems] = useState([]);
  const [log, setLog] = useState([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    try {
      const [d, l] = await Promise.all([api.get('/due'), api.get('/notifications')]);
      setItems(d.data.items);
      setLog(l.data.notifications);
      refreshDue?.();
    } catch (e) { toast(errMsg(e, t('err.generic')), 'error'); }
  }, [refreshDue]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [load]);

  const actions = useDueActions(load);
  const rows = items.filter((i) => (filter === 'all' || i.status === filter) && `${i.child_name} ${i.parent_name} ${i.vaccine_name}`.toLowerCase().includes(search.toLowerCase()));

  function exportCsv() {
    downloadCSV('bulilit-care-due-overdue.csv', [
      [t('due.child'), t('due.parent'), t('due.vaccine'), t('due.target'), t('due.contact'), t('vt.status')],
      ...rows.map((i) => [i.child_name, i.parent_name, i.vaccine_name, i.due_date, i.parent_phone || '', t(`status.${i.status}`)])
    ]);
  }

  const tabBtn = (k) => (
    <button onClick={() => setParams(k === 'log' ? { tab: 'log' } : {})}
      className={`rounded-lg px-4 py-2 text-sm font-semibold ${tab === k ? 'bg-pink-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}>
      {t(k === 'log' ? 'due.smsLog' : 'due.listTab')}
    </button>
  );

  return (
    <div className="space-y-4">
      <div className="no-print flex flex-wrap items-end justify-between gap-3">
        <div><h2 className="text-2xl font-bold">{t('due.title')}</h2><p className="text-sm text-slate-500">{t('dash.dueSub')}</p></div>
        <div className="flex gap-2">{tabBtn('due')}{tabBtn('log')}</div>
      </div>

      {tab === 'due' ? (
        <>
          <div className="no-print flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('due.search')} aria-label={t('due.search')} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none" />
              <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label={t('vt.status')} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm">
                <option value="all">{t('common.all')}</option><option value="overdue">{t('status.overdue')}</option><option value="due_soon">{t('status.due_soon')}</option>
              </select>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={exportCsv} className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2 text-xs font-semibold hover:bg-slate-50"><Download size={14} /> {t('common.exportCsv')}</button>
              <button onClick={() => actions.batch(items.length)} disabled={actions.busy === 'batch'} className="flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 disabled:opacity-60"><Send size={14} /> {t('due.batch')}</button>
              <button onClick={() => window.print()} className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700"><Printer size={14} /> {t('due.printList')}</button>
            </div>
          </div>
          <div id="print-area" className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="hidden p-4 print:block"><h2 className="text-xl font-bold">{t('due.title')}</h2><p className="text-xs">{fmtDate(new Date().toISOString())}</p></div>
            <DueTable items={rows} actions={actions} />
          </div>
        </>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead><tr className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
              <th className="p-4 font-semibold">{t('log.date')}</th><th className="p-4 font-semibold">{t('due.child')}</th><th className="p-4 font-semibold">{t('log.message')}</th><th className="p-4 font-semibold">{t('log.sms')}</th>
            </tr></thead>
            <tbody>
              {log.length === 0 && <tr><td colSpan="4" className="p-6 text-center text-slate-400">{t('log.empty')}</td></tr>}
              {log.map((n) => (
                <tr key={n.id} className="border-t border-slate-100 align-top">
                  <td className="p-4 whitespace-nowrap">{fmtDate(n.created_at)}</td>
                  <td className="p-4"><p className="font-semibold">{n.first_name} {n.last_name}</p><p className="text-xs text-slate-400">{n.parent_name} · {n.parent_phone || '—'}</p></td>
                  <td className="p-4 text-slate-600">{n.message}</td>
                  <td className="p-4"><span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">{t(`sms.${n.sms_status}`)}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
