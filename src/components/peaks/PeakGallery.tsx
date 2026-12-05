import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useI18n } from '@/i18n/I18nProvider';
import type { Peak } from '@/content/peaks';
import PhotoThumb from '@/components/peaks/PhotoThumb';

type Props = {
  peak: Peak;
  peakName: string;
  onClose: () => void;
};

// FR-10 / AC-11: lightbox gallery with next/prev, touch swipe, Esc to close
// and focus returned to the peak button that opened it.
// CR-05 (AC-20): rendered in a portal on document.body. Inside the animated
// section a `fixed` element is positioned against that section (a transformed
// ancestor), not against the screen, so the photo was pushed far below the
// viewport and could not be scrolled to.
export default function PeakGallery({ peak, peakName, onClose }: Props) {
  const { t } = useI18n();
  const [index, setIndex] = useState(0);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const touchX = useRef<number | null>(null);
  const total = peak.photos.length;

  const prev = useCallback(() => setIndex((i) => (i - 1 + total) % total), [total]);
  const next = useCallback(() => setIndex((i) => (i + 1) % total), [total]);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && total > 1) prev();
      if (e.key === 'ArrowRight' && total > 1) next();
    };
    document.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // Review A-02 (AC-25): while the gallery is open the rest of the page is inert, so
    // Tab and screen readers cannot reach it. The gallery itself lives in a portal outside #root.
    const root = document.getElementById('root');
    root?.setAttribute('inert', '');
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      root?.removeAttribute('inert');
    };
  }, [onClose, prev, next, total]);

  const alt = `${peakName} — ${t.peaks.photoOf} ${index + 1}/${total}`;

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex overflow-y-auto bg-black/85 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`${t.peaks.galleryLabel} — ${peakName}`}
      onClick={onClose}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 40) (dx < 0 ? next : prev)();
      }}
    >
      <div
        className="relative m-auto flex w-full max-w-3xl flex-col items-center gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* the frame never gets taller than the screen: width is limited by the available height */}
        <div
          className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl bg-ink-soft"
          style={{ width: 'min(100%, calc((100dvh - 9rem) * 4 / 3))' }}
        >
          {total > 0 ? (
            <PhotoThumb src={peak.photos[index]} alt={alt} className="h-full w-full object-contain" />
          ) : (
            <p className="text-white/50">{t.peaks.photoComingSoon}</p>
          )}
        </div>

        <p className="text-sm text-white/70">
          {peakName} — {t.peaks.photoOf} {index + 1}/{total}
        </p>

        {total > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label={t.peaks.prevLabel}
              className="absolute left-0 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-black/60 p-3 text-white transition-colors hover:bg-accent hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            >
              <ChevronLeft size={20} aria-hidden />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label={t.peaks.nextLabel}
              className="absolute right-0 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-black/60 p-3 text-white transition-colors hover:bg-accent hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            >
              <ChevronRight size={20} aria-hidden />
            </button>
          </>
        )}

        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={t.peaks.closeLabel}
          className="absolute -top-12 right-0 rounded-full border border-white/20 bg-black/60 p-2.5 text-white transition-colors hover:bg-accent hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
        >
          <X size={20} aria-hidden />
        </button>
      </div>
    </div>,
    document.body
  );
}
