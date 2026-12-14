import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Catalogue from "@/components/Catalogue";
import ProductView from "@/components/ProductView";
import PageHead from "@/components/PageHead";
import { CATEGORIES, PRODUCTS, findSection, fromPrice, getProduct, lek } from "@/lib/data";
import { img } from "@/lib/asset";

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
    openGraph: p.images[0] ? { images: [{ url: img(p.images[0]) }] } : undefined,
  };
}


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
  if (!getProduct(slug)) notFound();
  return <ProductView slug={slug} />;
}
