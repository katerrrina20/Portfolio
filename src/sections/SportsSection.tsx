import Section from '@/components/Section';
import PeaksSection from '@/sections/PeaksSection';
import { useI18n } from '@/i18n/I18nProvider';
import { useCountUp, useScrollReveal } from '@/hooks/useScrollReveal';

type Counter = { value: number; suffix: string; label: string };

function CounterCard({ counter }: { counter: Counter }) {
  const { ref, value } = useCountUp(counter.value);
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
      {/* FR-08: animated number counter for sports results */}
      <span ref={ref} className="block text-4xl font-bold text-accent md:text-5xl" aria-hidden>
        {value}
        {counter.suffix}
      </span>
      <span className="sr-only">{`${counter.value}${counter.suffix} ${counter.label}`}</span>
      <span className="mt-2 block text-sm text-white/60">{counter.label}</span>
    </div>
  );
}

// FR-03: section 03 — sports achievements with animated counters.
export default function SportsSection() {
  const { t } = useI18n();
  const { ref, visible } = useScrollReveal<HTMLDivElement>();

  return (
    <Section
      id="sports"
      number={t.nav.sections[2].number}
      heading={t.sports.heading}
      lead={t.sports.lead}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {t.sports.counters.map((counter) => (
          <CounterCard key={counter.label} counter={counter} />
        ))}
      </div>
      <div ref={ref} className="mt-10 flex max-w-3xl flex-col gap-4">
        {t.sports.story.map((paragraph, i) => (
          <p
            key={paragraph}
            style={{ transitionDelay: `${i * 120}ms` }}
            className={`border-l-2 border-accent/50 pl-4 text-base leading-relaxed text-white/80 transition-all duration-500 ease-out ${
              visible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`}
          >
            {paragraph}
          </p>
        ))}
      </div>
      {/* FR-09 / FR-10: interactive peaks subsection below the athletics counters */}
      <PeaksSection />
    </Section>
  );
}
