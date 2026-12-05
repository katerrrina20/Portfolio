import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useI18n } from '@/i18n/I18nProvider';
import { formatPeakDates } from '@/content/peaks';
import type { Peak } from '@/content/peaks';
import PhotoThumb from '@/components/peaks/PhotoThumb';

/**
 * CR-04 / AC-18 / AC-19: the popover is rendered in a portal on document.body,
 * so the overflow clipping of the mountain container can no longer cut it off.
 * It is positioned with measured, viewport-based (fixed) coordinates:
 *   - above the marker by default, flipped below if there is no room above;
 *   - clamped horizontally so it never leaves the viewport (8 px margin);
 *   - on screens narrower than 640 px it becomes a bottom sheet.
 */

const MARGIN = 8;
// The site header is sticky (about 72 px tall); the popover must not hide under it.
const TOP_SAFE = 84;
const GAP = 12;
const MAX_W = 240;
const SHEET_BREAKPOINT = 640;

type Pos =
  | { mode: 'sheet' }
  | { mode: 'float'; left: number; top: number; width: number; place: 'top' | 'bottom'; arrowLeft: number };

type Props = {
  peak: Peak;
  anchor: HTMLElement | null;
  onOpenGallery: () => void;
  onClose: () => void;
  onPointerEnter: () => void;
  onPointerLeave: () => void;
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export default function PeakPopover({
  peak,
  anchor,
  onOpenGallery,
  onClose,
  onPointerEnter,
  onPointerLeave,
}: Props) {
  const { t, lang } = useI18n();
  const ref = useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = useState<Pos | null>(null);
  const [offscreen, setOffscreen] = useState(false);
  const name = peak.name[lang];
  const dates = formatPeakDates(peak.dates, lang);

  useLayoutEffect(() => {
    if (!anchor) return;
    let raf = 0;

    const compute = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (vw < SHEET_BREAKPOINT) {
        setPos({ mode: 'sheet' });
        return;
      }
      const a = anchor.getBoundingClientRect();
      // The marker is out of view (e.g. the page is still smooth-scrolling to a
      // keyboard-focused peak): hide the popover instead of closing it, and show
      // it again as soon as the marker is back on screen.
      const off = a.bottom < TOP_SAFE - 40 || a.top > vh;
      setOffscreen(off);
      if (off) return;
      const width = Math.min(MAX_W, vw - 2 * MARGIN);
      const height = ref.current?.offsetHeight ?? 220;
      const cx = a.left + a.width / 2;
      const left = clamp(cx - width / 2, MARGIN, vw - width - MARGIN);
      const spaceAbove = a.top - TOP_SAFE;
      const spaceBelow = vh - a.bottom - MARGIN;
      const place: 'top' | 'bottom' =
        spaceAbove >= height + GAP || spaceAbove >= spaceBelow ? 'top' : 'bottom';
      const rawTop = place === 'top' ? a.top - height - GAP : a.bottom + GAP;
      const top = clamp(rawTop, TOP_SAFE, Math.max(TOP_SAFE, vh - height - MARGIN));
      setPos({ mode: 'float', left, top, width, place, arrowLeft: clamp(cx - left, 16, width - 16) });
    };

    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(compute);
    };

    compute();
    window.addEventListener('scroll', schedule, true);
    window.addEventListener('resize', schedule);
    // the content changes height when the language (and so the text length) changes
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null;
    if (ref.current) ro?.observe(ref.current);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule, true);
      window.removeEventListener('resize', schedule);
      ro?.disconnect();
    };
  }, [anchor, peak.slug, lang]);

  const sheet = pos?.mode === 'sheet';

  const base: React.CSSProperties = !pos
    ? { position: 'fixed', top: 0, left: 0, visibility: 'hidden', width: MAX_W }
    : pos.mode === 'sheet'
      ? { position: 'fixed', left: MARGIN, right: MARGIN, bottom: MARGIN }
      : { position: 'fixed', left: pos.left, top: pos.top, width: pos.width };
  const style: React.CSSProperties =
    offscreen && !sheet ? { ...base, visibility: 'hidden', pointerEvents: 'none' } : base;

  return createPortal(
    <div
      ref={ref}
      role="group"
      data-peak-popover
      aria-label={name}
      style={style}
      className="z-40 rounded-2xl border border-accent/40 bg-ink-soft/95 p-4 shadow-xl shadow-black/50 backdrop-blur"
      onClick={(e) => e.stopPropagation()}
      onPointerEnter={(e) => e.pointerType === 'mouse' && onPointerEnter()}
      onPointerLeave={(e) => e.pointerType === 'mouse' && onPointerLeave()}
    >
      {pos?.mode === 'float' && (
        <span
          aria-hidden
          className={`absolute h-3 w-3 rotate-45 border-accent/40 bg-ink-soft ${
            pos.place === 'top' ? '-bottom-1.5 border-b border-r' : '-top-1.5 border-l border-t'
          }`}
          style={{ left: pos.arrowLeft - 6 }}
        />
      )}

      {sheet && (
        <button
          type="button"
          onClick={onClose}
          aria-label={t.peaks.closePopoverLabel}
          className="absolute right-2 top-2 rounded-full border border-white/15 p-1.5 text-white/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
        >
          <X size={16} aria-hidden />
        </button>
      )}

      <div
        className={sheet ? 'overflow-y-auto' : ''}
        style={sheet ? { maxHeight: 'calc(70vh - 2rem)' } : undefined}
      >
      <h4 className={`break-words text-sm font-semibold text-white ${sheet ? 'pr-8' : ''}`}>{name}</h4>
      <p className="mt-1 text-xs text-white/70">
        {t.peaks.altitude}: {peak.altitude} {t.peaks.meters}
      </p>
      {dates && (
        <p className="mt-0.5 text-xs text-white/70">
          {t.peaks.date}: {dates}
        </p>
      )}

      {peak.photos.length > 0 ? (
        <div className="mt-3 grid grid-cols-3 gap-1.5">
          {peak.photos.slice(0, 3).map((src) => (
            <PhotoThumb
              key={src}
              src={src}
              alt={`${name} — ${t.peaks.photosLabel}`}
              className="aspect-square w-full rounded-lg object-cover"
            />
          ))}
        </div>
      ) : (
        <p className="mt-3 rounded-lg bg-white/5 px-2 py-2 text-center text-[11px] text-white/60">
          {t.peaks.photoComingSoon}
        </p>
      )}

      {peak.photos.length > 0 && (
        <button
          type="button"
          onClick={onOpenGallery}
          className="mt-3 w-full rounded-full bg-accent px-3 py-2 text-xs font-semibold text-ink transition-transform hover:scale-[1.02] focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
        >
          {t.peaks.popoverHint}
        </button>
      )}
      </div>
    </div>,
    document.body
  );
}
