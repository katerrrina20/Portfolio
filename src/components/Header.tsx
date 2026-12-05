import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import LanguageSelector from '@/components/LanguageSelector';
import { useI18n } from '@/i18n/I18nProvider';

type Props = {
  activeId: string;
};

const SECTION_IDS = ['education', 'academic', 'sports', 'extracurricular', 'plans'];

// FR-02: the numbered menu (01-05) is reachable from every page/section.
export default function Header({ activeId }: Props) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const links = [
    { id: 'home', number: '', title: t.nav.home },
    ...SECTION_IDS.map((id, i) => ({
      id,
      number: t.nav.sections[i].number,
      title: t.nav.sections[i].title,
    })),
  ];

  const goTo = (id: string) => {
    setOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        scrolled || open ? 'bg-ink/90 backdrop-blur-md' : 'bg-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 md:px-8">
        <button
          type="button"
          onClick={() => goTo('home')}
          className="text-sm font-bold uppercase tracking-[0.2em] text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
        >
          EF<span className="text-accent">.</span>
        </button>

        <nav aria-label={t.nav.menuLabel} className="hidden md:block">
          <ul className="flex items-center gap-6">
            {links.slice(1).map((link) => (
              <li key={link.id}>
                <button
                  type="button"
                  onClick={() => goTo(link.id)}
                  aria-current={activeId === link.id ? 'true' : undefined}
                  className={`group flex items-baseline gap-1.5 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${
                    activeId === link.id ? 'text-accent' : 'text-white/75 hover:text-white'
                  }`}
                >
                  <span className="text-[10px] font-semibold text-accent/80">{link.number}</span>
                  {link.title}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <LanguageSelector />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t.nav.closeLabel : t.nav.menuLabel}
            className="inline-flex rounded-lg border border-white/15 p-2 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent md:hidden"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* AC-02: full section list on mobile, no horizontal scrolling */}
      {open && (
        <nav
          id="mobile-menu"
          aria-label={t.nav.menuLabel}
          className="border-t border-white/10 bg-ink/95 px-5 pb-6 pt-2 backdrop-blur-md md:hidden"
        >
          <ul className="flex flex-col">
            {links.map((link) => (
              <li key={link.id}>
                <button
                  type="button"
                  onClick={() => goTo(link.id)}
                  className="flex w-full items-baseline gap-3 border-b border-white/5 py-3.5 text-left text-lg text-white/85 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                >
                  {link.number && <span className="text-xs font-semibold text-accent">{link.number}</span>}
                  {link.title}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
