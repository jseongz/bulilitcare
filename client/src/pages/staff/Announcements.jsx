import { useCallback, useEffect, useState } from 'react';
import { Megaphone, Pencil, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { useI18n } from '../../i18n/I18nContext';

const EMPTY = { title: '', body: '', tag: 'Notice' };
export default function Announcements() {
  const { t } = useI18n();
  const [rows, setRows] = useState([]); const [f, setF] = useState(EMPTY); const [editId, setEditId] = useState(null);
  const load = useCallback(() => api.get('/announcements').then((r) => setRows(r.data.announcements)), []);
  useEffect(() => { load(); }, [load]);
  async function save(e) {
    e.preventDefault();
    await (editId ? api.put(`/announcements/${editId}`, f) : api.post('/announcements', f));
    setF(EMPTY); setEditId(null); load();
  }
  const inp = 'mt-1 w-full rounded-lg border border-pink-200 p-2.5 text-sm outline-none focus:border-pink-500';
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <form onSubmit={save} className="h-fit rounded-2xl border border-pink-100 bg-white p-5 shadow-sm">
        <h2 className="mb-3 flex items-center gap-2 text-lg font-bold"><Megaphone size={18} className="text-pink-500" /> {t('x.ann')}</h2>
        <label className="mb-3 block text-sm font-medium">{t('x.title')}<input required className={inp} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></label>
        <label className="mb-3 block text-sm font-medium">{t('x.tag')}<input className={inp} value={f.tag} onChange={(e) => setF({ ...f, tag: e.target.value })} /></label>
        <label className="mb-3 block text-sm font-medium">{t('x.message')}<textarea required rows="4" maxLength="500" className={inp} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} /></label>
        <button className="w-full rounded-full bg-pink-500 py-2.5 font-semibold text-white">{editId ? t('x.save') : t('x.post')}</button>
      </form>
      <div className="space-y-3 lg:col-span-2">
        {rows.map((a) => (
          <div key={a.id} className="rounded-2xl border border-pink-100 bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2"><div><span className="rounded-full bg-pink-50 px-2 py-0.5 text-xs font-semibold text-pink-700">{a.tag}</span><p className="mt-1 font-bold">{a.title}</p></div>
              <div className="flex gap-1"><button onClick={() => { setEditId(a.id); setF({ title: a.title, body: a.body, tag: a.tag }); }} aria-label={t('common.edit')} className="rounded-md bg-blue-100 p-2 text-blue-700"><Pencil size={14} /></button>
                <button onClick={() => window.confirm(t('common.delete') + '?') && api.delete(`/announcements/${a.id}`).then(load)} aria-label={t('common.delete')} className="rounded-md bg-red-100 p-2 text-red-700"><Trash2 size={14} /></button></div></div>
            <p className="mt-1 text-sm text-slate-600">{a.body}</p><p className="mt-2 text-xs text-slate-400">{a.author} · {new Date(a.created_at).toLocaleDateString()}</p>
          </div>))}
        {!rows.length && <p className="text-center text-sm text-slate-400">{t('x.noAnn')}</p>}
      </div>
    </div>
  );
}
