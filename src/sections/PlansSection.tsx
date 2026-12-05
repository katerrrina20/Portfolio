import { GraduationCap, Briefcase, Compass, Flag } from 'lucide-react';
import Section from '@/components/Section';
import { useI18n } from '@/i18n/I18nProvider';
import { useScrollReveal } from '@/hooks/useScrollReveal';

const ICONS = [Briefcase, GraduationCap, Compass, Flag];

// FR-03: section 05 — plans for study and career.
export default function PlansSection() {
  const { t } = useI18n();
  const { ref, visible } = useScrollReveal<HTMLDivElement>();

  return (
    <Section
      id="plans"
      number={t.nav.sections[4].number}
      heading={t.plans.heading}
      lead={t.plans.lead}
    >
      <div ref={ref} className="grid gap-4 sm:grid-cols-2">
        {t.plans.items.map((item, i) => {
          const Icon = ICONS[i % ICONS.length];
          return (
            <article
              key={item.title}
              style={{ transitionDelay: `${i * 100}ms` }}
              className={`rounded-2xl border border-white/10 bg-white/5 p-6 transition-all duration-500 ease-out hover:border-accent/40 ${
                visible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
              }`}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/15 text-accent">
                <Icon size={20} aria-hidden />
              </span>
              <h3 className="mt-4 text-lg font-semibold text-white">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/70">{item.text}</p>
            </article>
          );
        })}
      </div>
    </Section>
  );
}
