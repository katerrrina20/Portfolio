import { Mail, ShieldCheck } from 'lucide-react';
import LanguageSelector from '@/components/LanguageSelector';
import { useI18n } from '@/i18n/I18nProvider';

// FR-07: "email me" link (no contact form) + short privacy statement.
export default function Footer() {
  const { t } = useI18n();

  return (
    <footer className="border-t border-white/10 bg-black/40">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-3 md:px-8">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.25em] text-white/50">
            {t.footer.contactTitle}
          </h2>
          <a
            href={`mailto:${t.footer.email}`}
            className="mt-3 inline-flex items-center gap-2 text-lg text-white transition-colors hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            <Mail size={18} aria-hidden />
            {t.footer.contactLabel}
          </a>
          <p className="mt-2 break-all text-sm text-white/50">{t.footer.email}</p>
        </div>

        <div>
          <h2 className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-white/50">
            <ShieldCheck size={14} aria-hidden />
            {t.footer.privacyTitle}
          </h2>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/60">{t.footer.privacyText}</p>
        </div>

        <div className="flex flex-col items-start gap-4 md:items-end">
          <LanguageSelector />
          <p className="text-xs leading-relaxed text-white/60 md:text-right">
            © {t.footer.yearLabel} — {t.footer.assignmentNote}
          </p>
        </div>
      </div>
    </footer>
  );
}
