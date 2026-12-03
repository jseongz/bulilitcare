import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Power, KeyRound } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../i18n/I18nContext';
import { useToast } from '../../components/Toast';
import Modal from '../../components/Modal';
import { errMsg } from '../../utils';

const EMPTY = { name: '', username: '', password: '', phone: '', role: 'health_worker', active: true };
const input = 'mt-1 w-full rounded-lg border border-slate-300 p-2.5 font-normal outline-none focus:border-pink-500';

export default function StaffAccounts() {
  const { t } = useI18n();
  const { user } = useAuth();
  const toast = useToast();
  const [staff, setStaff] = useState([]);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');

  const load = useCallback(() => api.get('/staff').then((r) => setStaff(r.data.staff)).catch((e) => toast(errMsg(e, t('err.generic')), 'error')), []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [load]);

  function open(s) {
    setError('');
    setForm(s ? { name: s.name, username: s.username, password: '', phone: s.phone || '', role: s.role, active: !!s.active } : EMPTY);
    setModal({ id: s ? s.id : null });
  }

  async function save(e) {
    e.preventDefault();
    setError('');
    try {
      if (modal.id) await api.put(`/staff/${modal.id}`, form);
      else await api.post('/staff', form);
      toast(t(modal.id ? 'staff.updated' : 'staff.created'));
      setModal(null);
      load();
    } catch (err) { setError(errMsg(err, t('err.generic'))); }
  }

  async function toggle(s) {
    try {
      await api.put(`/staff/${s.id}`, { name: s.name, phone: s.phone, role: s.role, active: !s.active });
      toast(t(s.active ? 'staff.disabled' : 'staff.enabled'));
      load();
    } catch (err) { toast(errMsg(err, t('err.generic')), 'error'); }
  }

  async function resetPw(s) {
    const pw = window.prompt('New temporary password for ' + s.name + ' (min 6 characters):');
    if (!pw) return;
    try { await api.post(`/staff/${s.id}/reset-password`, { password: pw }); window.alert('Password reset. Tell the user to change it after login.'); }
    catch (e) { window.alert(e.response?.data?.message || 'Failed'); }
  }

  async function remove(s) {
    if (!window.confirm(t('staff.confirmDelete', { name: s.name }))) return;
    try { await api.delete(`/staff/${s.id}`); toast(t('staff.deleted')); load(); }
    catch (err) { toast(errMsg(err, t('err.generic')), 'error'); }
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div><h2 className="text-2xl font-bold">{t('staff.title')}</h2><p className="text-sm text-slate-500">{t('staff.subtitle')}</p></div>
        <button onClick={() => open(null)} className="flex items-center gap-2 rounded-lg bg-pink-600 px-4 py-2 text-sm font-semibold text-white hover:bg-pink-700"><Plus size={15} /> {t('staff.add')}</button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead><tr className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
            <th className="p-4 font-semibold">{t('parents.name')}</th><th className="p-4 font-semibold">{t('parents.username')}</th><th className="p-4 font-semibold">{t('staff.role')}</th>
            <th className="p-4 font-semibold">{t('parents.phone')}</th><th className="p-4 font-semibold">{t('vt.status')}</th><th className="p-4 text-center font-semibold">{t('common.actions')}</th>
          </tr></thead>
          <tbody>
            {staff.map((s) => (
              <tr key={s.id} className="border-t border-slate-100 hover:bg-slate-50">
                <td className="p-4 font-semibold">{s.name}{s.id === user.id && <span className="ml-2 text-xs font-normal text-slate-400">({t('staff.you')})</span>}</td>
                <td className="p-4">{s.username}</td><td className="p-4">{t(`role.${s.role}`)}</td><td className="p-4">{s.phone || '—'}</td>
                <td className="p-4"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${s.active ? 'bg-pink-50 text-pink-700' : 'bg-slate-100 text-slate-500'}`}>{t(s.active ? 'staff.active' : 'staff.inactive')}</span></td>
                <td className="p-4"><div className="flex justify-center gap-2">
                  {(s.id === user.id || s.role === 'health_worker' || (user.role === 'superadmin' && s.role === 'admin')) ? <>
                  <button onClick={() => resetPw(s)} aria-label="Reset password" title="Reset password" className="rounded-md bg-amber-100 p-2 text-amber-700"><KeyRound size={15} /></button>
                  <button onClick={() => open(s)} aria-label={t('common.edit')} title={t('common.edit')} className="rounded-md bg-blue-100 p-2 text-blue-700"><Pencil size={15} /></button>
                  </> : <span className="text-xs text-slate-300">—</span>}
                  {s.id !== user.id && (s.role === 'health_worker' || user.role === 'superadmin') && s.role !== 'superadmin' && <>
                    <button onClick={() => toggle(s)} aria-label={t(s.active ? 'staff.disable' : 'staff.enable')} title={t(s.active ? 'staff.disable' : 'staff.enable')} className="rounded-md bg-amber-100 p-2 text-amber-700"><Power size={15} /></button>
                    <button onClick={() => remove(s)} aria-label={t('common.delete')} title={t('common.delete')} className="rounded-md bg-red-100 p-2 text-red-700"><Trash2 size={15} /></button>
                  </>}
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal title={t(modal.id ? 'staff.edit' : 'staff.new')} onClose={() => setModal(null)}>
          <form onSubmit={save} className="space-y-3">
            {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}
            <label className="block text-sm font-medium">{t('parents.name')} *<input required className={input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
            {!modal.id && <label className="block text-sm font-medium">{t('parents.username')} *<input required className={input} value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} /></label>}
            <label className="block text-sm font-medium">{t(modal.id ? 'parents.newPassword' : 'parents.password')}{!modal.id && ' *'}<input required={!modal.id} minLength={6} className={input} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
            <label className="block text-sm font-medium">{t('parents.phone')}<input className={input} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
            <label className="block text-sm font-medium">{t('staff.role')}
              <select className={input} disabled={modal.id === user.id} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="health_worker">{t('role.health_worker')}</option>{user.role === 'superadmin' && <option value="admin">{t('role.admin')}</option>}</select></label>
            <div className="flex gap-3 pt-2">
              <button className="rounded-lg bg-pink-600 px-5 py-2.5 font-semibold text-white hover:bg-pink-700">{t(modal.id ? 'common.saveChanges' : 'staff.create')}</button>
              <button type="button" onClick={() => setModal(null)} className="rounded-lg border px-5 py-2.5 font-semibold">{t('common.cancel')}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}