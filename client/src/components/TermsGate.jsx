import { useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/I18nContext';
import { errMsg } from '../utils';

// 1) First login: accept Terms & Conditions.  2) Staff-issued temporary password: must choose a new one.
export default function TermsGate({ children }) {
  const { user } = useAuth();
  const { t } = useI18n();
  const [termsOk, setTermsOk] = useState(user.terms !== false);
  const [pwOk, setPwOk] = useState(!user.must_change);
  const [checked, setChecked] = useState(false);
  const [f, setF] = useState({ current_password: '', new_password: '' });
  const [err, setErr] = useState('');
  const save = (patch) => localStorage.setItem('bc_user', JSON.stringify({ ...user, ...patch }));

  async function accept() {
    await api.post('/auth/accept-terms');
    save({ terms: true });
    setTermsOk(true);
  }
  async function changePw(e) {
    e.preventDefault();
    setErr('');
    try { await api.post('/auth/change-password', f); save({ must_change: false }); setPwOk(true); }
    catch (er) { setErr(errMsg(er, t('err.generic'))); }
  }
  const inp = 'mt-1 w-full rounded-xl border border-pink-200 p-3 font-normal outline-none focus:border-pink-500';

  if (termsOk && pwOk) return children;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-pink-900/40 p-4">
      {!termsOk ? (
        <div className="max-h-[90vh] w-full max-w-lg overflow-auto rounded-3xl bg-white p-6 shadow-2xl">
          <h2 className="mb-3 text-xl font-bold">{t('x.termsTitle')}</h2>
          <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-600">{[1, 2, 3, 4, 5].map((n) => <li key={n}>{t(`x.t${n}`)}</li>)}</ol>
          <label className="mt-4 flex items-start gap-2 text-sm font-medium"><input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} className="mt-1 accent-pink-500" />{t('x.accept')}</label>
          <button disabled={!checked} onClick={accept} className="mt-4 w-full rounded-full bg-pink-500 py-3 font-semibold text-white disabled:opacity-40">{t('x.continue')}</button>
        </div>
      ) : (
        <form onSubmit={changePw} className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
          <h2 className="text-xl font-bold">{t('fp.title')}</h2>
          <p className="mb-4 mt-1 text-sm text-slate-500">{t('fp.sub')}</p>
          {err && <p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-600">{err}</p>}
          <label className="mb-3 block text-sm font-medium">{t('x.curPw')}<input required type="password" value={f.current_password} onChange={(e) => setF({ ...f, current_password: e.target.value })} className={inp} /></label>
          <label className="mb-1 block text-sm font-medium">{t('x.newPw')}<input required type="password" value={f.new_password} onChange={(e) => setF({ ...f, new_password: e.target.value })} className={inp} /></label>
          <p className="mb-4 text-xs text-slate-400">{t('x.pwHint')}</p>
          <button className="w-full rounded-full bg-pink-500 py-3 font-semibold text-white">{t('x.save')}</button>
        </form>
      )}
    </div>
  );
}