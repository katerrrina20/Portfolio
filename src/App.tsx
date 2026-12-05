import { useEffect, useState } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Home from '@/sections/Home';
import EducationSection from '@/sections/EducationSection';
import AcademicSection from '@/sections/AcademicSection';
import SportsSection from '@/sections/SportsSection';
import ExtracurricularSection from '@/sections/ExtracurricularSection';
import PlansSection from '@/sections/PlansSection';
import { I18nProvider, useI18n } from '@/i18n/I18nProvider';

const SECTION_IDS = ['education', 'academic', 'sports', 'extracurricular', 'plans'];

function Page() {
  const { t } = useI18n();
  const [activeId, setActiveId] = useState('home');

  // FR-08: highlight the section currently on screen
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return; // the menu simply has no highlight
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        }
      },
      { rootMargin: '-40% 0px -55% 0px' }
    );
    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-ink text-white antialiased">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-ink"
      >
        {t.a11y.skipToContent}
      </a>
      <Header activeId={activeId} />
      <main id="main">
        <Home />
        <EducationSection />
        <AcademicSection />
        <SportsSection />
        <ExtracurricularSection />
        <PlansSection />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <Page />
    </I18nProvider>
  );
}
