import { useEffect, useState } from 'react';
import { useI18n } from '@/i18n/I18nProvider';
import { prefersReducedMotion } from '@/hooks/useScrollReveal';

// FR-06 / AC-13b / AC-14b / AC-15b: lightweight inline SVG scene. It animates
// only while visible and becomes a static frame when reduced motion is enabled.
export default function DriveScene({ className }: { className?: string }) {
  const { t } = useI18n();
  const [inView, setInView] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion);

  useEffect(() => {
    const scene = document.getElementById('drive-scene');
    if (!scene || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.08 });
    observer.observe(scene);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mediaQuery.matches);
    mediaQuery.addEventListener('change', onChange);
    return () => mediaQuery.removeEventListener('change', onChange);
  }, []);

  const isAnimating = inView && !reducedMotion;

  return (
    <div
      id="drive-scene"
      className={`${className ?? ''} ${isAnimating ? 'drive-scene-active' : ''}`}
      role="img"
      aria-label={t.extracurricular.driveSceneAlt}
    >
      <svg viewBox="0 0 800 420" className="h-full w-full" aria-hidden="true" focusable="false">
        <rect width="800" height="420" rx="24" fill="#0c0e12" />

        <g className="drive-silhouette-back" fill="#14171d">
          <path d="M-40 275 L25 220 L80 246 L150 188 L220 246 L285 205 L355 260 L430 215 L500 255 L585 184 L650 244 L735 204 L840 268 L840 330 L-40 330 Z" />
        </g>
        <g className="drive-silhouette-front" fill="#14171d" opacity="0.82">
          <path d="M-40 302 L45 258 L104 285 L175 230 L244 291 L320 242 L390 285 L470 238 L545 292 L620 244 L704 285 L840 236 L840 340 L-40 340 Z" />
        </g>

        <path d="M0 324 H800 V420 H0 Z" fill="#14171d" />
        <g className="drive-road-dashes" fill="#ffc21a" opacity="0.75">
          <rect x="-120" y="350" width="90" height="5" rx="2.5" />
          <rect x="40" y="350" width="90" height="5" rx="2.5" />
          <rect x="200" y="350" width="90" height="5" rx="2.5" />
          <rect x="360" y="350" width="90" height="5" rx="2.5" />
          <rect x="520" y="350" width="90" height="5" rx="2.5" />
          <rect x="680" y="350" width="90" height="5" rx="2.5" />
          <rect x="840" y="350" width="90" height="5" rx="2.5" />
        </g>

        <g transform="translate(106 0)">
          <path
            d="M54 300 L68 245 L113 224 L164 171 L225 143 L395 143 L447 164 L502 209 L540 226 L558 268 L552 300 Z"
            fill="#14171d"
            stroke="#ffc21a"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M62 290 H556 L548 310 H58 Z" fill="#0c0e12" />
          <path d="M151 216 L181 177 L228 151 H293 V216 Z" fill="#0c0e12" stroke="#ffc21a" strokeWidth="2" />
          <path d="M304 216 V151 H389 L437 171 L478 216 Z" fill="#0c0e12" stroke="#ffc21a" strokeWidth="2" />
          <path d="M296 151 V218" stroke="#ffc21a" strokeWidth="2" opacity="0.8" />
          <path d="M471 184 L514 218 L529 226 L494 230 L464 204 Z" fill="#0c0e12" />
          <path d="M151 276 H467" stroke="#ffc21a" strokeWidth="3" opacity="0.85" />
          <path d="M72 240 L102 230 L116 240 L86 249 Z" fill="#ffc21a" />
          <path d="M530 222 L550 229 L550 244 L531 241 Z" fill="#ffc21a" opacity="0.9" />
          <path d="M454 151 L480 143 L519 146 L501 155 Z" fill="#0c0e12" stroke="#ffc21a" strokeWidth="2" />
          <path d="M467 147 V136 M503 147 V137" stroke="#ffc21a" strokeWidth="3" />

          <g transform="translate(151 288)">
            <g className="drive-wheel">
              <circle r="43" fill="#0c0e12" stroke="#ffc21a" strokeWidth="3" />
              <circle r="28" fill="#14171d" stroke="#ffc21a" strokeWidth="2" />
              <path d="M0 -25 V25 M-25 0 H25 M-18 -18 L18 18 M18 -18 L-18 18" stroke="#ffc21a" strokeWidth="3" />
              <circle r="7" fill="#ffc21a" />
            </g>
          </g>
          <g transform="translate(464 288)">
            <g className="drive-wheel">
              <circle r="43" fill="#0c0e12" stroke="#ffc21a" strokeWidth="3" />
              <circle r="28" fill="#14171d" stroke="#ffc21a" strokeWidth="2" />
              <path d="M0 -25 V25 M-25 0 H25 M-18 -18 L18 18 M18 -18 L-18 18" stroke="#ffc21a" strokeWidth="3" />
              <circle r="7" fill="#ffc21a" />
            </g>
          </g>
        </g>
      </svg>
      <p className="mt-3 text-center text-xs uppercase tracking-[0.2em] text-white/60">
        {t.extracurricular.sceneTitle} — {t.extracurricular.sceneHint}
      </p>
    </div>
  );
}
