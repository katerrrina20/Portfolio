import { useI18n } from '@/i18n/I18nProvider';
import { useCountUp, useScrollReveal } from '@/hooks/useScrollReveal';
import { peaks } from '@/content/peaks';

type Stat = { value: number; suffix: string; label: string };

function StatCard({ stat }: { stat: Stat }) {
  const { ref, value } = useCountUp(stat.value);
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-5 text-center">
      <span ref={ref} className="block text-3xl font-bold text-accent md:text-4xl" aria-hidden>
        {value}
        {stat.suffix}
      </span>
      <span className="sr-only">{`${stat.value} ${stat.label}`}</span>
      <span className="mt-1 block text-xs text-white/60">{stat.label}</span>
    </div>
  );
}

// FR-05: home with short intro.
export default function Home() {
  const { t } = useI18n();
  const { ref, visible } = useScrollReveal<HTMLDivElement>();

  const stats = [
    t.home.stats.unt,
    t.home.stats.years,
    // FR-09 / AC-12: peak count is derived from src/content/peaks.json
    { ...t.home.stats.peaks, value: peaks.length },
    t.home.stats.countries,
  ];

  const scrollToEducation = () =>
    document.getElementById('education')?.scrollIntoView({ behavior: 'smooth' });

  return (
    <section id="home" ref={ref} aria-label={t.nav.home} className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 right-[-10%] h-[480px] w-[480px] rounded-full bg-accent/10 blur-3xl"
      />
      <div
        className={`mx-auto flex min-h-[100svh] max-w-6xl flex-col justify-center px-5 pb-16 pt-28 transition-all duration-700 ease-out md:px-8 ${
          visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
        }`}
      >
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-accent">
          {t.home.university}
        </p>
        <p className="mt-6 text-lg text-white/60">{t.home.greeting}</p>
        <h1 className="mt-2 text-5xl font-bold leading-[1.1] text-white md:text-7xl">
          {t.home.name}
        </h1>
        <p className="mt-4 text-xl font-medium text-white/80 md:text-2xl">{t.home.role}</p>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-white/60 md:text-lg">
          {t.home.intro}
        </p>
        <div className="mt-8">
          <button
            type="button"
            onClick={scrollToEducation}
            className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-ink transition-transform hover:scale-[1.03] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {t.home.scrollCta} ↓
          </button>
        </div>
        <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {stats.map((stat) => (
            <StatCard key={stat.label} stat={stat} />
          ))}
        </div>
      </div>
    </section>
  );
}
