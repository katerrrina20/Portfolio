import { Footprints, Mountain, Atom, Plane, CarFront } from 'lucide-react';
import Section from '@/components/Section';
import DriveScene from '@/components/DriveScene';
import { useI18n } from '@/i18n/I18nProvider';
import { useScrollReveal } from '@/hooks/useScrollReveal';

const ICONS = [Footprints, Mountain, Atom, Plane, CarFront];

// FR-03 + FR-06: section 04 — lightweight animated 2D driving scene.
export default function ExtracurricularSection() {
  const { t } = useI18n();
  const { ref, visible } = useScrollReveal<HTMLUListElement>();

  return (
    <Section
      id="extracurricular"
      number={t.nav.sections[3].number}
      heading={t.extracurricular.heading}
      lead={t.extracurricular.lead}
    >
      <div className="grid gap-10 lg:grid-cols-2">
        <ul ref={ref} className="flex flex-col gap-4">
          {t.extracurricular.items.map((item, i) => {
            const Icon = ICONS[i % ICONS.length];
            return (
              <li
                key={item.title}
                style={{ transitionDelay: `${i * 100}ms` }}
                className={`flex gap-4 rounded-2xl border border-white/10 bg-white/5 p-5 transition-all duration-500 ease-out ${
                  visible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                }`}
              >
                <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent">
                  <Icon size={20} aria-hidden />
                </span>
                <div>
                  <h3 className="text-lg font-semibold text-white">{item.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-white/70">{item.text}</p>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="lg:sticky lg:top-28 lg:self-start">
          <DriveScene className="aspect-square w-full rounded-2xl border border-white/10 bg-white/5" />
        </div>
      </div>
    </Section>
  );
}
