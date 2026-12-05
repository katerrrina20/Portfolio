import raw from '@/content/peaks.json';

export type LangCode = 'kk' | 'ru' | 'en';

export interface Peak {
  slug: string;
  altitude: number;
  dates: string[];
  photos: string[];
  name: Record<LangCode, string>;
}

// FR-09: single source of truth for peaks — drives the mountain range in
// section 03 AND the peak counter on the Home stat card (AC-12).
export const peaks = raw.peaks as Peak[];

// Month names are written out instead of using Intl.DateTimeFormat, because some
// browsers have no Kazakh month names and print "2026 M10 11" instead (found while
// testing the Kazakh version). The dates are fixed ISO strings, so this is safe.
const MONTHS: Record<LangCode, string[]> = {
  kk: ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан'],
  ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};

function formatDate(iso: string, lang: LangCode): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  const month = MONTHS[lang][m - 1];
  if (lang === 'kk') return `${y} ж. ${d} ${month}`;
  if (lang === 'ru') return `${d} ${month} ${y} г.`;
  return `${d} ${month} ${y}`;
}

export function formatPeakDates(dates: string[], lang: LangCode): string {
  return dates.map((d) => formatDate(d, lang)).join(' • ');
}
