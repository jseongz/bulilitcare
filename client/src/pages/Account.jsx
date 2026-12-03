import { useState } from 'react';
import { KeyRound } from 'lucide-react';
import api from '../services/api';
import { useI18n } from '../i18n/I18nContext';
import { errMsg } from '../utils';

export default function Account() {
  const { t } = useI18n();
  const [f, setF] = useState({ current_password: '', new_password: '' });
  const [msg, setMsg] = useState(null);
  async function submit(e) {
    e.preventDefault();
    try { await api.post('/auth/change-password', f); setMsg({ ok: true, text: t('x.pwDone') }); setF({ current_password: '', new_password: '' }); }
    catch (err) { setMsg({ ok: false, text: errMsg(err, t('err.generic')) }); }
  }
  const inp = 'mt-1 w-full rounded-xl border border-pink-200 p-3 font-normal outline-none focus:border-pink-500';
  return (
    <form onSubmit={submit} className="mx-auto max-w-md rounded-2xl border border-pink-100 bg-white p-6 shadow-sm">
      <h2 className="mb-4 flex items-center gap-2 text-lg font-bold"><KeyRound className="text-pink-500" size={20} /> {t('x.account')}</h2>
      {msg && <p className={`mb-3 rounded-lg p-3 text-sm ${msg.ok ? 'bg-pink-50 text-pink-700' : 'bg-red-50 text-red-600'}`}>{msg.text}</p>}
      <label className="mb-3 block text-sm font-medium">{t('x.curPw')}<input required type="password" value={f.current_password} onChange={(e) => setF({ ...f, current_password: e.target.value })} className={inp} /></label>
      <label className="mb-1 block text-sm font-medium">{t('x.newPw')}<input required type="password" value={f.new_password} onChange={(e) => setF({ ...f, new_password: e.target.value })} className={inp} /></label>
      <p className="mb-4 text-xs text-slate-400">{t('x.pwHint')}</p>
      <button className="w-full rounded-full bg-pink-500 py-3 font-semibold text-white">{t('x.save')}</button>
    </form>
  );
}
