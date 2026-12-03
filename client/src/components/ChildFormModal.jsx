import { useEffect, useState } from 'react';
import api from '../services/api';
import Modal from './Modal';
import { useI18n } from '../i18n/I18nContext';
import { useToast } from './Toast';
import { errMsg } from '../utils';

const EMPTY = { first_name: '', last_name: '', birth_date: '', sex: 'M', address: '', parent_id: '' };
const NEW_PARENT = { name: '', username: '', password: '', phone: '', language: 'en' };
const input = 'mt-1 w-full rounded-lg border border-slate-300 p-2.5 font-normal outline-none focus:border-pink-500';

// Add / edit a child. Can also create the parent account on the spot.
export default function ChildFormModal({ child, onClose, onSaved }) {
  const { t } = useI18n();
  const toast = useToast();
  const [form, setForm] = useState(
    child
      ? { first_name: child.first_name, last_name: child.last_name, birth_date: String(child.birth_date).slice(0, 10), sex: child.sex, address: child.address || '', parent_id: String(child.parent_id) }
      : EMPTY
  );
  const [parents, setParents] = useState([]);
  const [newParent, setNewParent] = useState(false);
  const [pf, setPf] = useState(NEW_PARENT);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { api.get('/parents').then((r) => setParents(r.data.parents)).catch(() => {}); }, []);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      let parent_id = form.parent_id;
      if (newParent) {
        const { data } = await api.post('/parents', pf);
        parent_id = String(data.id);
        setForm((f) => ({ ...f, parent_id }));
        setNewParent(false);
      }
      if (!parent_id) throw { response: { data: { message: t('child.parentRequired') } } };
      const payload = { ...form, parent_id };
      if (!child) {
        const dup = await api.get('/dupcheck', { params: { first_name: form.first_name, last_name: form.last_name, birth_date: form.birth_date } }).catch(() => null);
        const m = dup?.data?.matches || [];
        if (m.length && !window.confirm(`Possible duplicate record: ${m.map((x) => `${x.first_name} ${x.last_name} (parent: ${x.parent_name})`).join(', ')}.\n\nSave anyway?`)) { setBusy(false); return; }
      }
      if (child) await api.put(`/children/${child.id}`, payload);
      else await api.post('/children', payload);
      toast(t(child ? 'child.updated' : 'child.added'));
      onSaved?.();
      onClose();
    } catch (err) {
      setError(errMsg(err, t('err.generic')));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal title={t(child ? 'child.editTitle' : 'child.addTitle')} onClose={onClose} wide>
      <form onSubmit={submit}>
        {error && <p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm font-medium">{t('child.firstName')} *
            <input required className={input} value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} /></label>
          <label className="text-sm font-medium">{t('child.lastName')} *
            <input required className={input} value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} /></label>
          <label className="text-sm font-medium">{t('child.birthDate')} *
            <input required type="date" className={input} value={form.birth_date} onChange={(e) => setForm({ ...form, birth_date: e.target.value })} /></label>
          <label className="text-sm font-medium">{t('child.sex')} *
            <select className={input} value={form.sex} onChange={(e) => setForm({ ...form, sex: e.target.value })}>
              <option value="M">{t('sex.M')}</option><option value="F">{t('sex.F')}</option></select></label>
          <label className="text-sm font-medium sm:col-span-2">{t('child.zone')}
            <input className={input} placeholder="Purok 1, Zone 4" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></label>
        </div>

        <div className="mt-4 rounded-xl bg-slate-50 p-4">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-semibold">{t('child.parentAccount')}</p>
            <button type="button" onClick={() => setNewParent(!newParent)} className="text-xs font-semibold text-pink-700 hover:underline">
              {newParent ? t('child.pickExisting') : t('child.newParent')}
            </button>
          </div>
          {!newParent ? (
            <select className={input} value={form.parent_id} onChange={(e) => setForm({ ...form, parent_id: e.target.value })}>
              <option value="">{t('child.selectParent')}</option>
              {parents.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.username})</option>)}
            </select>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-medium">{t('parents.name')} *<input required className={input} value={pf.name} onChange={(e) => setPf({ ...pf, name: e.target.value })} /></label>
              <label className="text-xs font-medium">{t('parents.phone')}<input className={input} placeholder="09171234567" value={pf.phone} onChange={(e) => setPf({ ...pf, phone: e.target.value })} /></label>
              <label className="text-xs font-medium">{t('parents.username')} *<input required className={input} value={pf.username} onChange={(e) => setPf({ ...pf, username: e.target.value })} /></label>
              <label className="text-xs font-medium">{t('parents.password')} *<input required minLength={6} className={input} value={pf.password} onChange={(e) => setPf({ ...pf, password: e.target.value })} /></label>
              <label className="text-xs font-medium sm:col-span-2">{t('parents.language')}
                <select className={input} value={pf.language} onChange={(e) => setPf({ ...pf, language: e.target.value })}>
                  <option value="en">English</option><option value="tl">Tagalog</option></select></label>
            </div>
          )}
        </div>

        <div className="mt-5 flex gap-3">
          <button disabled={busy} className="rounded-lg bg-pink-600 px-5 py-2.5 font-semibold text-white hover:bg-pink-700 disabled:opacity-60">
            {t(child ? 'common.saveChanges' : 'child.create')}
          </button>
          <button type="button" onClick={onClose} className="rounded-lg border px-5 py-2.5 font-semibold">{t('common.cancel')}</button>
        </div>
      </form>
    </Modal>
  );
}
