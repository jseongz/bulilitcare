import { useI18n } from '../i18n/I18nContext';

const CLS = {
  given: 'bg-pink-50 text-pink-700',
  overdue: 'bg-red-50 text-red-600',
  due_soon: 'bg-amber-50 text-amber-700',
  upcoming: 'bg-slate-100 text-slate-600',
  full: 'bg-pink-50 text-pink-700',
  ongoing: 'bg-amber-50 text-amber-700',
  normal: 'bg-pink-50 text-pink-700',
  underweight: 'bg-amber-50 text-amber-700',
  stunted: 'bg-red-50 text-red-600',
  no_data: 'bg-slate-100 text-slate-500'
};

// kind: 'status' (vaccine dose) | 'vax' (child overall) | 'nutri' (nutrition)
export default function StatusBadge({ value, kind = 'status' }) {
  const { t } = useI18n();
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${CLS[value] || CLS.no_data}`}>
      {t(`${kind}.${value}`)}
    </span>
  );
}
