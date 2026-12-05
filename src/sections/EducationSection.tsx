import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import Section from '@/components/Section';
import { useI18n } from '@/i18n/I18nProvider';

type Entry = { name: string; detail: string };

function EducationRow({
  entry,
  title,
  hint,
  defaultOpen,
}: {
  entry: Entry;
  title: string;
  hint: string;
  defaultOpen: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = `edu-panel-${title.replace(/\s+/g, '-').toLowerCase()}`;

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <span>
          <span className="block text-xs font-semibold uppercase tracking-[0.2em] text-accent">{title}</span>
          <span className="mt-1 block text-lg font-semibold text-white md:text-xl">{entry.name}</span>
        </span>
        <ChevronDown
          size={22}
          aria-hidden
          className={`shrink-0 text-white/50 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
        />
      </button>
      <div id={panelId} hidden={!open} className="px-6 pb-6">
        <p className="text-base leading-relaxed text-white/70">{entry.detail}</p>
        <span className="sr-only">{hint}</span>
      </div>
    </div>
  );
}

// FR-04: expandable Education section (University + School).
export default function EducationSection() {
  const { t } = useI18n();

  return (
    <Section
      id="education"
      number={t.nav.sections[0].number}
      heading={t.education.heading}
      lead={t.education.lead}
    >
      <div className="flex flex-col gap-4">
        <EducationRow
          entry={t.education.university}
          title={t.education.universityTitle}
          hint={t.education.expandHint}
          defaultOpen
        />
        <EducationRow
          entry={t.education.school}
          title={t.education.schoolTitle}
          hint={t.education.expandHint}
          defaultOpen={false}
        />
      </div>
    </Section>
  );
}
