import Link from "next/link";
import type { ReactNode } from "react";

/*
  Head of every inner page. "red": the crimson band (workshop, gallery, ordering, contact).
  "clean": white with breadcrumbs, for the shop pages (catalogue, categories, products).
*/
export default function PageHead({
  crumbs = [],
  title,
  lead,
  children,
  compact = false,
  clean = false,
}: {
  crumbs?: { href: string; label: string }[];
  title?: ReactNode;
  lead?: ReactNode;
  children?: ReactNode;
  compact?: boolean;
  clean?: boolean;
}) {
  if (clean) {
    return (
      <section className={title ? "shop-head" : ""}>
        <div className={`wrap ${title ? "pt-5 pb-6 md:pt-6 md:pb-7" : "pt-5 pb-1"}`}>
          <nav aria-label="Ku je" className="crumbs" data-reveal="eyebrow">
            <Link href="/" aria-label="Kreu">
              <svg viewBox="0 0 24 24" width={16} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round" aria-hidden>
                <path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />
              </svg>
            </Link>
            {crumbs.map((c) => (
              <span key={c.href} className="flex items-center gap-1.5">
                <span className="sl" aria-hidden>
                  ›
                </span>
                <Link href={c.href}>{c.label}</Link>
              </span>
            ))}
          </nav>
          {title && (
            <h1 className="display text-[clamp(28px,3.2vw,44px)] mt-3" data-reveal>
              {title}
            </h1>
          )}
          {lead && (
            <p className="text-ink-2 mt-2 max-w-[62ch] text-[15.5px]" data-reveal>
              {lead}
            </p>
          )}
          {children && <div data-reveal>{children}</div>}
        </div>
      </section>
    );
  }
  return (
    <section className="red-band on-red">
      <div className={`wrap ${compact ? "pt-8 pb-8" : "pt-[clamp(36px,5vw,64px)] pb-[clamp(40px,5vw,64px)]"}`}>
        <nav aria-label="Ku je" data-reveal="eyebrow" className="font-mono text-[12px] uppercase tracking-[.06em] text-white/65 flex flex-wrap gap-x-2">
          <Link href="/" className="hover:text-white">Kreu</Link>
          {crumbs.map((c) => (
            <span key={c.href} className="flex gap-2">
              <span aria-hidden>/</span>
              <Link href={c.href} className="hover:text-white">{c.label}</Link>
            </span>
          ))}
        </nav>
        {title && <h1 className="display text-[clamp(34px,4.4vw,62px)] mt-4" data-reveal>{title}</h1>}
        {lead && <p className="lead text-white/85 mt-4 max-w-[52ch]" data-reveal>{lead}</p>}
        {children && <div data-reveal>{children}</div>}
      </div>
    </section>
  );
}
