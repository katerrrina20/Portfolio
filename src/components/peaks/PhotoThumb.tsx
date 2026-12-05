import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { useI18n } from '@/i18n/I18nProvider';

type Props = {
  src: string;
  alt: string;
  className?: string;
};

// NFR-05: photos are lazy-loaded with explicit dimensions; if a photo is not
// uploaded yet, a clearly labeled neutral placeholder is shown instead.
export default function PhotoThumb({ src, alt, className }: Props) {
  const { t } = useI18n();
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-1 rounded-xl bg-white/5 text-white/40 ${className ?? ''}`}
        role="img"
        aria-label={t.peaks.photoComingSoon}
      >
        <ImageOff size={20} aria-hidden />
        <span className="px-2 text-center text-[11px] leading-tight">{t.peaks.photoComingSoon}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={640}
      height={480}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
