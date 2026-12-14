import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Catalogue from "@/components/Catalogue";
import PageHead from "@/components/PageHead";
import ProductGallery from "@/components/ProductGallery";
import ProductCard, { fitLabel } from "@/components/ProductCard";
import Price, { FittingNote } from "@/components/Price";
import FitCheck from "@/components/FitCheck";
import CarLogo from "@/components/CarLogo";
import PhotoCredit from "@/components/PhotoCredit";
import BuyBar from "@/components/BuyBar";
import OrderButton from "@/components/OrderButton";
import { Chat, Truck, Check, Instagram, Phone, Shield, WhatsApp, Wrench } from "@/components/Icons";
import { CATEGORIES, PRODUCTS, findSection, fitMake, fromPrice, getCategory, getProduct, lek } from "@/lib/data";
import { telLink } from "@/lib/order";
import { asset } from "@/lib/asset";

export const dynamicParams = false;
// one route for products, categories and sub-categories (their slugs never overlap)
export function generateStaticParams() {
  const sections = CATEGORIES.flatMap((c) => [c.slug, ...c.subs.map((s) => s.slug)]);
  return [...PRODUCTS.map((p) => p.slug), ...sections].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const slug = (await params).slug;
  const sec = findSection(slug);
  if (sec) {
    const list = PRODUCTS.filter((x) => (sec.sub ? x.sub === sec.sub.slug : x.category === sec.cat.slug));
    const from = fromPrice(list);
    return {
      title: sec.sub?.name ?? sec.cat.name,
      description: `${sec.sub?.name ?? sec.cat.name}: ${list.length} artikuj${from ? `, duke filluar nga ${lek(from)}` : ""}. Montim te Auto Aksesorë Hoxha, Elbasan.`,
    };
  }
  const p = getProduct(slug);
  if (!p) return {};
  return {
    title: p.name,
    description: `${p.summary} ${p.price ? lek(p.price.lek) + "." : ""} Auto Aksesorë Hoxha, Elbasan.`,
    openGraph: p.images[0] ? { images: [{ url: asset(`/img/${p.images[0]}.webp`) }] } : undefined,
  };
}

// only real Instagram shortcodes get a "see the video" link
const reelUrl = (code: string) => (/^[A-Za-z0-9_-]{9,}$/.test(code) ? `https://www.instagram.com/reel/${code}/` : null);

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const sec = findSection(slug);
  if (sec) return <SectionPage slug={slug} />;
  return <ProductPage slug={slug} />;
}

function SectionPage({ slug }: { slug: string }) {
  const { cat, sub } = findSection(slug)!;
  const crumbs = [{ href: "/katalogu/", label: "Katalogu" }, { href: `/katalogu/${cat.slug}/`, label: cat.name }];
  if (sub) crumbs.push({ href: `/katalogu/${sub.slug}/`, label: sub.name });
  return (
    <>
      <PageHead clean crumbs={crumbs} title={sub?.name ?? cat.name} lead={sub ? `Nga ${cat.name.toLowerCase()}.` : cat.short} />
      <div className="pt-6" />
      <Suspense fallback={<div className="wrap py-16 text-ink-2">Duke ngarkuar…</div>}>
        <Catalogue section={slug} />
      </Suspense>
    </>
  );
}

function ProductPage({ slug }: { slug: string }) {
  const p = getProduct(slug);
  if (!p) notFound();
  const cat = getCategory(p.category)!;
  const sub = cat.subs.find((x) => x.slug === p.sub);
  const related = PRODUCTS.filter((x) => x.category === p.category && x.slug !== p.slug).slice(0, 4);
  const reel = p.source.map(reelUrl).find(Boolean);

  return (
    <>
      <PageHead
        clean
        crumbs={[
          { href: "/katalogu/", label: "Katalogu" },
          { href: `/katalogu/${cat.slug}/`, label: cat.name },
          ...(sub ? [{ href: `/katalogu/${sub.slug}/`, label: sub.name }] : []),
          { href: `/katalogu/${p.slug}/`, label: p.name },
        ]}
      />

      <section className="wrap pt-5 md:pt-8 pb-16 grid grid-cols-1 gap-8 md:gap-12 md:grid-cols-[1.1fr_1fr] items-start">
        <div className="min-w-0 md:sticky md:top-24" data-reveal="frame">
          <ProductGallery images={p.images} alt={p.name} />
          {p.placeholders.includes("web-photo") && <PhotoCredit images={p.images} className="mt-3" />}
        </div>

        <div className="min-w-0">
          <p className="flex items-center gap-2.5 font-mono text-[12px] uppercase tracking-[.06em] text-ink-2" data-reveal="eyebrow">
            {fitMake(p) && <CarLogo make={fitMake(p)!} size={22} className="text-ink" />}
            {fitLabel(p)}
          </p>
          <h1 className="display text-[clamp(25px,2.6vw,36px)] mt-3" data-reveal>{p.name}</h1>
          <div className="mt-5">
            <FitCheck slug={p.slug} />
          </div>

          <div className="mt-7 pt-6 border-t border-line" data-reveal>
            <Price price={p.price} placeholders={p.placeholders} size="lg" note={p.priceNote} />
            <p className="mt-2 text-[15px] text-ink-2">
              <FittingNote price={p.price} placeholders={p.placeholders} />
            </p>
          </div>

          <div className="mt-7 grid gap-2.5 sm:grid-cols-[1fr_auto]">
            <span id="order-main">
              <OrderButton className="btn btn-red btn-block" req={{ product: p.slug }}>
                <WhatsApp /> Porosit në WhatsApp
              </OrderButton>
            </span>
            <a className="btn btn-line" href={telLink}>
              <Phone /> Telefono
            </a>
          </div>
          <ul className="mt-5 grid gap-2 text-[14px] text-ink-2">
            <li className="flex items-center gap-2.5"><Wrench width={18} className="text-crimson" /> Montim te punishtja jonë në Elbasan</li>
            <li className="flex items-center gap-2.5"><Truck width={18} className="text-crimson" /> {p.fast ? "Dërgesa 24–48 orë në gjithë Shqipërinë" : "Transport në gjithë Shqipërinë"}</li>
            <li className="flex items-center gap-2.5"><Chat width={18} className="text-crimson" /> Porosi e shpejtë në WhatsApp, pa regjistrim</li>
            {p.details.some((d) => d.toLowerCase().includes("garanci")) && (
              <li className="flex items-center gap-2.5"><Shield width={18} className="text-crimson" /> {p.details.find((d) => d.toLowerCase().includes("garanci"))}</li>
            )}
          </ul>

          <div className="mt-9">
            <p className="lead">{p.summary}</p>
            {p.details.length > 0 && (
              <ul className="mt-5 grid gap-2.5">
                {p.details.map((d) => (
                  <li key={d} className="flex gap-2.5">
                    <Check width={20} className="text-crimson flex-none mt-0.5" /> {d}
                  </li>
                ))}
              </ul>
            )}
            {p.includes && (
              <div className="mt-7 rounded-[var(--radius)] bg-bone p-5 md:p-6">
                <h3 className="display text-[20px]">Çfarë përfshin kiti</h3>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {p.includes.map((d) => (
                    <li key={d} className="flex gap-2.5 text-[15px]">
                      <span className="mt-[9px] w-1.5 h-1.5 rounded-full bg-crimson flex-none" /> {d}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {p.fitNote && <p className="mt-5 text-[15px] text-ink-2">{p.fitNote}</p>}
            {reel && (
              <a className="mt-6 inline-flex items-center gap-2 font-semibold underline underline-offset-4" href={reel} target="_blank" rel="noopener">
                <Instagram width={18} /> Shiko videon në Instagram
              </a>
            )}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="bg-bone py-14 md:py-20">
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
              <h2 className="display h-sec" data-reveal>Nga e njëjta kategori</h2>
              <Link className="btn btn-line btn-sm" href={`/katalogu/${cat.slug}/`} data-reveal>
                {cat.name}
              </Link>
            </div>
            <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
              {related.map((r) => (
                <ProductCard key={r.slug} p={r} sizes="(max-width: 1024px) 50vw, 25vw" />
              ))}
            </div>
          </div>
        </section>
      )}

      <BuyBar slug={p.slug} price={p.price ? lek(p.price.lek) : "Çmimi në WhatsApp"} />
    </>
  );
}
