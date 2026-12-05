import { LANGS, useI18n } from '@/i18n/I18nProvider';
// FR-02 / AC-01: language selector visible on every page; switching keeps scroll position.
// Review A-01 (AC-21): every button gets its own accessible name that starts with the
// visible text ("KK — Қазақша"), so screen readers and voice control can tell them apart.
const NATIVE_NAMES: Record<string, string> = { kk: 'Қазақша', ru: 'Русский', en: 'English' };

export default function LanguageSelector() {
  const { lang, setLang, t } = useI18n();

  return (
    <div
      role="group"
      aria-label={t.a11y.langSwitchLabel}
      className="flex items-center gap-1 rounded-full border border-white/15 bg-white/5 p-1"
    >
      {LANGS.map((code) => {
        const active = code === lang;
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLang(code)}
            aria-pressed={active}
            lang={code}
            aria-label={`${t.language[code]} — ${NATIVE_NAMES[code]}`}
            className={`rounded-full px-2.5 py-1 text-xs font-semibold tracking-wider transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              active ? 'bg-accent text-ink' : 'text-white/70 hover:text-white'
            }`}
          >
            {t.language[code]}
          </button>
        );
      })}
    </div>
  );
}
