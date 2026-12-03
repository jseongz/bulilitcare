import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, KeyRound } from 'lucide-react';
import api from '../../services/api';
import { useI18n } from '../../i18n/I18nContext';
import { useToast } from '../../components/Toast';
import Modal from '../../components/Modal';
import { errMsg } from '../../utils';

const EMPTY = { name: '', username: '', password: '', phone: '', language: 'en' };
const input = 'mt-1 w-full rounded-lg border border-slate-300 p-2.5 font-normal outline-none focus:border-pink-500';

export default function Parents() {
  const { t } = useI18n();
  const toast = useToast();
  const [parents, setParents] = useState([]);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null); // {id|null}
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');

  const load = useCallback(() => api.get('/parents', { params: { search } }).then((r) => setParents(r.data.parents)).catch((e) => toast(errMsg(e, t('err.generic')), 'error')), [search]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [load]);

  function open(p) {
    setError('');
    setForm(p ? { name: p.name, username: p.username, password: '', phone: p.phone || '', language: p.language || 'en' } : EMPTY);
    setModal({ id: p ? p.id : null });
  }

  async function save(e) {
    e.preventDefault();
    setError('');
    try {
      if (modal.id) await api.put(`/parents/${modal.id}`, form);
      else await api.post('/parents', form);
      toast(t(modal.id ? 'parents.updated' : 'parents.created'));
      setModal(null);
      load();
    } catch (err) { setError(errMsg(err, t('err.generic'))); }
  }

  async function resetPw(p) {
    const pw = window.prompt('New temporary password for ' + p.name + ' (min 6 characters):');
    if (!pw) return;
    try { await api.post(`/parents/${p.id}/reset-password`, { password: pw }); window.alert('Password reset. Tell the user to change it after login.'); }
    catch (e) { window.alert(e.response?.data?.message || 'Failed'); }
  }

  async function remove(p) {
    if (!window.confirm(t('parents.confirmDelete', { name: p.name }))) return;
    try { await api.delete(`/parents/${p.id}`); toast(t('parents.deleted')); load(); }
    catch (err) { toast(errMsg(err, t('err.generic')), 'error'); }
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div><h2 className="text-2xl font-bold">{t('parents.title')}</h2><p className="text-sm text-slate-500">{t('parents.subtitle')}</p></div>
        <div className="flex gap-2">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('parents.search')} aria-label={t('parents.search')} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none" />
          <button onClick={() => open(null)} className="flex items-center gap-2 rounded-lg bg-pink-600 px-4 py-2 text-sm font-semibold text-white hover:bg-pink-700"><Plus size={15} /> {t('parents.add')}</button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead><tr className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
            <th className="p-4 font-semibold">{t('parents.name')}</th><th className="p-4 font-semibold">{t('parents.username')}</th><th className="p-4 font-semibold">{t('parents.phone')}</th>
            <th className="p-4 font-semibold">{t('parents.language')}</th><th className="p-4 font-semibold">{t('parents.children')}</th><th className="p-4 text-center font-semibold">{t('common.actions')}</th>
          </tr></thead>
          <tbody>
            {parents.length === 0 && <tr><td colSpan="6" className="p-6 text-center text-slate-400">{t('common.noResults')}</td></tr>}
            {parents.map((p) => (
              <tr key={p.id} className="border-t border-slate-100 hover:bg-slate-50">
                <td className="p-4 font-semibold">{p.name}</td><td className="p-4">{p.username}</td><td className="p-4">{p.phone || '—'}</td>
                <td className="p-4">{p.language === 'tl' ? 'Tagalog' : 'English'}</td><td className="p-4">{p.children_count}</td>
                <td className="p-4"><div className="flex justify-center gap-2">
                  <button onClick={() => resetPw(p)} aria-label="Reset password" title="Reset password" className="rounded-md bg-amber-100 p-2 text-amber-700"><KeyRound size={15} /></button>
                  <button onClick={() => open(p)} aria-label={t('common.edit')} title={t('common.edit')} className="rounded-md bg-blue-100 p-2 text-blue-700"><Pencil size={15} /></button>
                  <button onClick={() => remove(p)} aria-label={t('common.delete')} title={t('common.delete')} className="rounded-md bg-red-100 p-2 text-red-700"><Trash2 size={15} /></button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal title={t(modal.id ? 'parents.edit' : 'parents.new')} onClose={() => setModal(null)}>
          <form onSubmit={save} className="space-y-3">
            {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}
            <label className="block text-sm font-medium">{t('parents.name')} *<input required className={input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
            <label className="block text-sm font-medium">{t('parents.phone')}<input className={input} placeholder="09171234567" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
            {!modal.id && <label className="block text-sm font-medium">{t('parents.username')} *<input required className={input} value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} /></label>}
            <label className="block text-sm font-medium">{t(modal.id ? 'parents.newPassword' : 'parents.password')}{!modal.id && ' *'}
              <input required={!modal.id} minLength={6} className={input} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
            <label className="block text-sm font-medium">{t('parents.language')}
              <select className={input} value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })}><option value="en">English</option><option value="tl">Tagalog</option></select>
              <span className="text-xs font-normal text-slate-400">{t('parents.languageHint')}</span></label>
            <div className="flex gap-3 pt-2">
              <button className="rounded-lg bg-pink-600 px-5 py-2.5 font-semibold text-white hover:bg-pink-700">{t(modal.id ? 'common.saveChanges' : 'parents.create')}</button>
              <button type="button" onClick={() => setModal(null)} className="rounded-lg border px-5 py-2.5 font-semibold">{t('common.cancel')}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
