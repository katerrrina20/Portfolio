import Section from '@/components/Section';
import { useI18n } from '@/i18n/I18nProvider';
import { useScrollReveal } from '@/hooks/useScrollReveal';

function RevealListItem({ children }: { children: string }) {
  const { ref, visible } = useScrollReveal<HTMLLIElement>();
  return (
    <li
      ref={ref}
      className={`flex gap-4 rounded-2xl border border-white/10 bg-white/5 p-5 transition-all duration-500 ease-out ${
        visible ? 'translate-x-0 opacity-100' : 'translate-x-4 opacity-0'
      }`}
    >
      <span aria-hidden className="mt-2 h-2 w-2 shrink-0 rounded-full bg-accent" />
      <p className="text-base leading-relaxed text-white/80">{children}</p>
    </li>
  );
}

// FR-03: section 02 — academic achievements + programming languages.
export default function AcademicSection() {
  const { t } = useI18n();

  return (
    <Section
      id="academic"
      number={t.nav.sections[1].number}
      heading={t.academic.heading}
      lead={t.academic.lead}
    >
      <div className="grid gap-10 md:grid-cols-[1.6fr_1fr]">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.25em] text-white/50">
            {t.academic.achievementsTitle}
          </h3>
          <ul className="mt-4 flex flex-col gap-3">
            {t.academic.achievements.map((item) => (
              <RevealListItem key={item}>{item}</RevealListItem>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.25em] text-white/50">
            {t.academic.skillsTitle}
          </h3>
          <ul className="mt-4 flex flex-wrap gap-3">
            {t.academic.skills.map((skill) => (
              <li
                key={skill}
                className="rounded-full border border-accent/40 bg-accent/10 px-4 py-2 text-sm font-semibold text-accent"
              >
                {skill}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
