import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Mountain } from 'lucide-react';
import { useI18n } from '@/i18n/I18nProvider';
import { peaks } from '@/content/peaks';
import { prefersReducedMotion, useScrollReveal } from '@/hooks/useScrollReveal';
import PeakGallery from '@/components/peaks/PeakGallery';
import PeakPopover from '@/components/peaks/PeakPopover';
import {
  BASE_Y,
  VB_H,
  VB_W,
  areaPath,
  buildFacets,
  buildRidge,
  layerRidge,
  linePath,
} from '@/lib/ridge';

/**
 * FR-09 / AC-12: the range is generated from src/content/peaks.json —
 * one item = one peak; height is proportional to the real altitude.
 * CR-04 / AC-16, AC-17: every peak is a real summit (valleys between them are
 * lower than both neighbours) and each marker sits exactly on its summit.
 * FR-10 / AC-09/10/11: hover, tap or focus opens a popover; Enter opens the
 * gallery; focus returns to the peak when the gallery closes.
 */

const HOVER_CLOSE_DELAY = 180;

export default function PeaksSection() {
  const { t, lang } = useI18n();
  const { ref, visible } = useScrollReveal<HTMLDivElement>();
  const reduced = useMemo(prefersReducedMotion, []);
  const sectionRef = useRef<HTMLElement | null>(null);

  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const [gallerySlug, setGallerySlug] = useState<string | null>(null);
  const pinned = useRef(false); // opened by click/tap: stays open until dismissed
  const closeTimer = useRef<number | undefined>(undefined);
  const suppressFocusOpen = useRef(false);
  const anchors = useRef<Record<string, HTMLButtonElement | null>>({});

  /* ---------- geometry (deterministic, derived from peaks.json) ---------- */

  const ridge = useMemo(() => buildRidge(peaks), []);
  const facets = useMemo(() => buildFacets(ridge), [ridge]);
  const layers = useMemo(
    () => [
      { pts: layerRidge('far', 215, 125), fill: '#14171d', stroke: '#2a2f3a', shift: 14 },
      { pts: layerRidge('mid', 268, 105), fill: '#181c24', stroke: '#3a4150', shift: 9 },
      { pts: layerRidge('near', 312, 70), fill: '#1b2028', stroke: '#3a4150', shift: 5 },
    ],
    []
  );

  /* ---------- scroll parallax: writes a CSS variable, no React re-render ---------- */

  useEffect(() => {
    if (reduced || typeof IntersectionObserver === 'undefined') return;
    const el = sectionRef.current;
    if (!el) return;
    let raf = 0;
    let inView = false;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (!inView) return;
        const rect = el.getBoundingClientRect();
        const progress = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
        el.style.setProperty('--peaks-p', Math.max(-1, Math.min(1, progress)).toFixed(3));
      });
    };
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) update();
    });
    io.observe(el);
    window.addEventListener('scroll', update, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', update);
      cancelAnimationFrame(raf);
    };
  }, [reduced]);

  /* ---------- popover open / close behaviour ---------- */

  const cancelClose = useCallback(() => {
    window.clearTimeout(closeTimer.current);
  }, []);

  const closePopover = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    pinned.current = false;
    setOpenSlug(null);
  }, []);

  const scheduleClose = useCallback(() => {
    if (pinned.current) return;
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpenSlug(null), HOVER_CLOSE_DELAY);
  }, []);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  // Esc and a press outside the marker / popover close it (also unpins it).
  useEffect(() => {
    if (!openSlug) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closePopover();
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Element | null;
      if (target?.closest('[data-peak-marker], [data-peak-popover]')) return;
      closePopover();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [openSlug, closePopover]);

  const openGallery = (slug: string) => {
    closePopover();
    setGallerySlug(slug);
  };

  // AC-11: after the gallery closes, focus goes back to the peak that opened it.
  const closeGallery = useCallback(() => {
    const slug = gallerySlug;
    setGallerySlug(null);
    if (!slug) return;
    requestAnimationFrame(() => {
      suppressFocusOpen.current = true;
      anchors.current[slug]?.focus({ preventScroll: true });
      suppressFocusOpen.current = false;
    });
  }, [gallerySlug]);

  const galleryPeak = peaks.find((p) => p.slug === gallerySlug) ?? null;
  const openPeak = peaks.find((p) => p.slug === openSlug) ?? null;

  return (
    <section ref={sectionRef} aria-label={t.peaks.heading} className="mt-16">
      <h3 className="text-2xl font-bold text-white md:text-3xl">{t.peaks.heading}</h3>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/60 md:text-base">{t.peaks.lead}</p>

      {/* Many peaks scroll horizontally INSIDE this box only, never the page. */}
      <div
        ref={ref}
        className="mt-8 overflow-x-auto rounded-3xl border border-white/10 bg-ink-soft/60"
      >
        <div
          className="relative"
          style={{ minWidth: Math.max(640, peaks.length * 96), aspectRatio: `${VB_W} / ${VB_H}` }}
        >
          <svg
            viewBox={`0 0 ${VB_W} ${VB_H}`}
            preserveAspectRatio="xMidYMax meet"
            className="absolute inset-0 h-full w-full"
            aria-hidden
          >
            <defs>
              {/* amber glow behind the range: the only colour added to the greys */}
              <radialGradient id="peakGlow" cx="50%" cy="40%" r="50%">
                <stop offset="0%" stopColor="#ffc21a" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#ffc21a" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="peakFog" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0c0e12" stopOpacity="0" />
                <stop offset="100%" stopColor="#0c0e12" stopOpacity="0.6" />
              </linearGradient>
              <linearGradient id="peakRock" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2a2f3a" />
                <stop offset="100%" stopColor="#14171d" />
              </linearGradient>
              <linearGradient id="peakAmber" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffc21a" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#ffc21a" stopOpacity="0" />
              </linearGradient>
              {/* static film grain, rendered once (not animated) */}
              <filter id="peakGrain" x="0" y="0" width="100%" height="100%">
                <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" />
                <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.5 0" />
              </filter>
            </defs>

            <ellipse cx={VB_W / 2} cy="170" rx="520" ry="230" fill="url(#peakGlow)" />

            {/* background layers, each with fog on top and a gentle scroll parallax */}
            {layers.map((l, i) => (
              <g
                key={i}
                style={
                  reduced
                    ? undefined
                    : { transform: `translateY(calc(var(--peaks-p, 0) * -${l.shift}px))` }
                }
              >
                <path d={areaPath(l.pts, VB_H + 20)} fill={l.fill} />
                <path d={linePath(l.pts)} fill="none" stroke={l.stroke} strokeWidth="1" opacity="0.7" />
                <rect x="0" y={BASE_Y - 190 + i * 40} width={VB_W} height={VB_H + 20} fill="url(#peakFog)" opacity="0.55" />
              </g>
            ))}

            {/* front range: rock faces, snow caps, then the amber ridge line */}
            <path d={areaPath(ridge.points, VB_H + 20)} fill="url(#peakRock)" />
            <path d={areaPath(ridge.points, VB_H + 20)} fill="url(#peakAmber)" />
            {facets.light.map((d, i) => (
              <path key={`l${i}`} d={d} fill="#ffffff" opacity="0.045" />
            ))}
            {facets.shadow.map((d, i) => (
              <path key={`s${i}`} d={d} fill="#000000" opacity="0.3" />
            ))}
            {facets.snow.map((d, i) => (
              <path key={`n${i}`} d={d} fill="#ffffff" opacity="0.82" />
            ))}
            <path
              d={linePath(ridge.points)}
              fill="none"
              stroke="#ffc21a"
              strokeWidth="2.2"
              strokeLinejoin="round"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={visible || reduced ? 0 : 1}
              style={{ transition: reduced ? undefined : 'stroke-dashoffset 1.8s ease-out' }}
            />

            <rect width={VB_W} height={VB_H} filter="url(#peakGrain)" opacity="0.07" />
          </svg>

          {/* peak markers: centred exactly on the summit point of the ridge (AC-17) */}
          {ridge.summits.map((s, i) => {
            const peak = peaks[i];
            const name = peak.name[lang];
            const open = openSlug === peak.slug;
            return (
              <button
                key={peak.slug}
                ref={(el) => {
                  anchors.current[peak.slug] = el;
                }}
                type="button"
                data-peak-marker
                data-peak-slug={peak.slug}
                style={{ left: `${(s.x / VB_W) * 100}%`, top: `${(s.y / VB_H) * 100}%` }}
                onPointerEnter={(e) => {
                  if (e.pointerType !== 'mouse') return;
                  cancelClose();
                  setOpenSlug(peak.slug);
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType === 'mouse') scheduleClose();
                }}
                onClick={() => {
                  if (pinned.current && openSlug === peak.slug) {
                    closePopover();
                  } else {
                    cancelClose();
                    pinned.current = true;
                    setOpenSlug(peak.slug);
                  }
                }}
                onFocus={() => {
                  if (suppressFocusOpen.current) return;
                  cancelClose();
                  setOpenSlug(peak.slug);
                }}
                onBlur={(e) => {
                  if ((e.relatedTarget as Element | null)?.closest('[data-peak-popover]')) return;
                  if (!pinned.current) setOpenSlug(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    openGallery(peak.slug);
                  }
                }}
                aria-haspopup="dialog"
                aria-expanded={open}
                aria-label={`${name}, ${peak.altitude} ${t.peaks.meters}. ${t.peaks.openGalleryHint}`}
                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full p-1.5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${
                  open ? 'text-white' : 'text-accent hover:text-white'
                }`}
              >
                {!reduced && (
                  <span
                    aria-hidden
                    className="absolute inset-1 rounded-full bg-accent/40"
                    style={{ animation: 'peak-pulse 2.4s ease-out infinite', animationDelay: `${i * 0.3}s` }}
                  />
                )}
                <Mountain size={20} aria-hidden className="relative drop-shadow" />
              </button>
            );
          })}
        </div>
      </div>

      {openPeak && !galleryPeak && (
        <PeakPopover
          peak={openPeak}
          anchor={anchors.current[openPeak.slug] ?? null}
          onOpenGallery={() => openGallery(openPeak.slug)}
          onClose={closePopover}
          onPointerEnter={cancelClose}
          onPointerLeave={scheduleClose}
        />
      )}

      {galleryPeak && (
        <PeakGallery peak={galleryPeak} peakName={galleryPeak.name[lang]} onClose={closeGallery} />
      )}
    </section>
  );
}
