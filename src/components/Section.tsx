import type { ReactNode } from 'react';
import { useScrollReveal } from '@/hooks/useScrollReveal';

type Props = {
  id: string;
  number: string;
  heading: string;
  lead: string;
  children: ReactNode;
};

export default function Section({ id, number, heading, lead, children }: Props) {
  const { ref, visible } = useScrollReveal<HTMLElement>();

  return (
    <section
      id={id}
      ref={ref}
      aria-labelledby={`${id}-heading`}
      className={`scroll-mt-24 transition-all duration-700 ease-out ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
      }`}
    >
      <div className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-28">
        <div className="flex items-baseline gap-4 md:gap-6">
          <span aria-hidden className="text-4xl font-bold text-accent md:text-6xl">
            {number}
          </span>
          <h2 id={`${id}-heading`} className="text-3xl font-bold leading-tight text-white md:text-5xl">
            {heading}
          </h2>
        </div>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/60 md:text-lg">{lead}</p>
        <div className="mt-10">{children}</div>
      </div>
    </section>
  );
}
