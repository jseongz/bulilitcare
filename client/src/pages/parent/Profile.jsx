import { useParent } from '../../context/ParentContext';
import { useI18n } from '../../i18n/I18nContext';
import { fmtDate, ageText, childCode } from '../../utils';

export default function Profile() {
  const { t } = useI18n();
  const { child } = useParent();
  const rows = [
    [t('card.name'), `${child.first_name} ${child.last_name}`],
    ['ID', childCode(child)],
    [t('card.sex'), t(`sex.${child.sex}`)],
    [t('card.birth'), fmtDate(child.birth_date)],
    [t('card.age'), ageText(child.birth_date, t)],
    [t('child.zone'), child.address || '—'],
    [t('card.parent'), child.parent_name],
    [t('due.contact'), child.parent_phone || '—']
  ];
  return (
    <div className="max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-xl font-bold">{t('pnav.profile')}</h2>
      <dl className="divide-y divide-slate-100 text-sm">
        {rows.map(([k, v]) => <div key={k} className="flex justify-between py-3"><dt className="text-slate-500">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
      </dl>
      <p className="mt-4 text-xs text-slate-400">{t('p.profileHint')}</p>
    </div>
  );
}
