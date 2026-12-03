import { useI18n } from '../../i18n/I18nContext';
import LanguagePicker from '../../components/LanguagePicker';

export default function ParentSettings() {
  const { t } = useI18n();
  return (
    <div className="max-w-2xl space-y-4">
      <h2 className="text-xl font-bold">{t('pnav.settings')}</h2>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-1 text-lg font-bold">{t('settings.language')}</h3>
        <p className="mb-4 text-sm text-slate-500">{t('settings.languageHintParent')}</p>
        <LanguagePicker />
      </section>
    </div>
  );
}
