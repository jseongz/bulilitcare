import { useState } from 'react';
import { Link } from 'react-router-dom';
import { User, Lock, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/I18nContext';
import { errMsg } from '../utils';
import { LangToggle } from '../components/PublicShell';

export default function Login() {
  const { login } = useAuth();
  const { t } = useI18n();
  const saved = localStorage.getItem('bc_remember') || '';
  const [username, setUsername] = useState(saved);
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(!!saved);
  const [show, setShow] = useState(false);
  const [forgot, setForgot] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      await login(username, password);
      if (remember) localStorage.setItem('bc_remember', username); else localStorage.removeItem('bc_remember');
    } catch (err) { setError(errMsg(err, t('login.noServer'))); } finally { setBusy(false); }
  }
  const box = 'flex items-center gap-3 rounded-xl border border-pink-200 bg-white px-4 focus-within:border-pink-500';
  const inp = 'w-full bg-transparent py-3 outline-none';

  return (
    <div className="grid min-h-screen md:grid-cols-2">
      <div className="relative hidden flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-pink-200 via-pink-100 to-fuchsia-100 p-10 text-center md:flex">
        <div className="absolute -left-16 -top-16 h-56 w-56 rounded-full bg-white/50" /><div className="absolute -bottom-20 -right-10 h-72 w-72 rounded-full bg-pink-300/40" />
        <img src="/logo.png" alt="Bulilit Care" className="relative h-56 object-contain" />
        <h2 className="relative mt-6 text-4xl font-extrabold text-pink-800">{t('l.tagline')}</h2>
        <p className="relative mt-2 font-semibold text-pink-600">{t('l.tag2')}</p>
      </div>

      <div className="flex items-center justify-center bg-white p-6">
        <form onSubmit={submit} className="w-full max-w-sm">
          <div className="mb-4 flex justify-end"><LangToggle /></div>
          <img src="/logo.png" alt="" className="mx-auto h-20 object-contain md:hidden" />
          <h1 className="mb-1 text-center text-3xl font-extrabold text-pink-800">{t('l.welcome')}</h1>
          <p className="mb-6 text-center text-sm text-slate-400">{t('login.subtitle')}</p>
          {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}
          <label className={`${box} mb-3`}><User size={18} className="text-pink-400" /><input required placeholder={t('login.username')} aria-label={t('login.username')} value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" className={inp} /></label>
          <label className={box}><Lock size={18} className="text-pink-400" /><input required type={show ? 'text' : 'password'} placeholder={t('login.password')} aria-label={t('login.password')} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" className={inp} />
            <button type="button" onClick={() => setShow(!show)} aria-label={show ? t('l.hide') : t('l.show')} className="text-pink-400">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></label>
          <div className="my-3 flex items-center justify-between text-sm">
            <label className="flex items-center gap-2"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="accent-pink-500" />{t('l.remember')}</label>
            <button type="button" onClick={() => setForgot(!forgot)} className="font-semibold text-pink-600">{t('l.forgot')}</button>
          </div>
          {forgot && <p className="mb-3 rounded-lg bg-pink-50 p-3 text-xs text-pink-700">{t('l.forgotMsg')}</p>}
          <button disabled={busy} className="w-full rounded-xl bg-pink-500 py-3 font-bold text-white hover:bg-pink-600 disabled:opacity-60">{busy ? t('login.signingIn') : t('login.signIn')}</button>
          <Link to="/" className="mt-3 block rounded-xl border-2 border-pink-300 py-3 text-center font-bold text-pink-600">{t('l.back')}</Link>
          <p className="mt-4 text-center text-sm text-slate-500">{t('l.noAcct')} <span className="font-semibold text-pink-600">{t('l.askCenter')}</span></p>
          <div className="my-4 flex items-center gap-3 text-xs text-slate-400"><span className="h-px flex-1 bg-pink-100" />{t('l.or')}<span className="h-px flex-1 bg-pink-100" /></div>
          <Link to="/faqs" className="block rounded-xl border-2 border-pink-300 py-3 text-center font-bold text-pink-600">{t('l.guest')}</Link>
          <p className="mt-5 flex justify-center gap-4 text-[11px] font-bold tracking-wide text-slate-500"><Link to="/terms">{t('l.terms')}</Link><Link to="/faqs">{t('l.faqs')}</Link><Link to="/privacy">{t('l.privacy')}</Link></p>
        </form>
      </div>
    </div>
  );
}
