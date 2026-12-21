import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import CanonicalLink from './CanonicalLink';

export default function RelatedLinks({ title, links, more = null, width = 'max-w-[1280px]' }) {
  if (!links.length) return null;
  const columns = links.length === 1 ? '' : links.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-3';
  return (
    <section className="border-t border-white/[0.08]">
      <div className={`mx-auto ${width} px-5 py-12 md:px-8 md:py-16`}>
        <div className="mb-7 flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="font-serif text-3xl tracking-tight text-white md:text-4xl">{title}</h2>
          {more && <CanonicalLink to={more.href} className="text-sm text-white/75 hover:text-white">{more.title} →</CanonicalLink>}
        </div>
        <div className={`grid gap-4 ${columns}`}>
          {links.map(link => (
            <CanonicalLink key={link.href} to={link.href} className="group flex items-start justify-between gap-4 rounded-sm border border-white/10 bg-white/[0.015] p-6 text-sm font-medium leading-relaxed text-white transition-colors hover:border-primary/55 hover:bg-white/[0.03]">
              {link.title}
              <ArrowUpRight aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-signal transition-transform group-hover:translate-x-0.5" />
            </CanonicalLink>
          ))}
        </div>
      </div>
    </section>
  );
}
