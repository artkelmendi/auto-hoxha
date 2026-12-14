"use client";

import { Suspense, useEffect, useState, type ReactNode } from "react";
import Catalogue from "@/components/Catalogue";
import PageHead from "@/components/PageHead";
import ProductView from "@/components/ProductView";
import { findSection, getProduct } from "@/lib/data";
import { loadLive, useLive } from "@/lib/live";

/*
  GitHub Pages serves the 404 page for /katalogu/<slug>/ of a product or (sub-)category added in
  /admin after the last build. If the live catalogue has that slug, show it instead of "not found".
*/
export default function LiveFallback({ children }: { children: ReactNode }) {
  useLive();
  const [slug, setSlug] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  useEffect(() => void loadLive().then(() => setDone(true)), []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read the URL once on the client
    setSlug(
      location.pathname.match(/\/katalogu\/([a-z0-9-]+)\/?$/)?.[1] ?? null,
    );
  }, []);
  if (slug && done) {
    if (getProduct(slug)) return <ProductView slug={slug} />;
    const sec = findSection(slug);
    if (sec)
      return (
        <>
          <PageHead
            clean
            crumbs={[
              { href: "/katalogu/", label: "Katalogu" },
              {
                href: `/katalogu/${slug}/`,
                label: sec.sub?.name ?? sec.cat.name,
              },
            ]}
            title={sec.sub?.name ?? sec.cat.name}
          />
          <div className="pt-6" />
          <Suspense>
            <Catalogue section={slug} />
          </Suspense>
        </>
      );
  }
  // until the live catalogue answers, a /katalogu/ link shows a short wait instead of "not found"
  if (slug && !done)
    return <div className="wrap py-24 text-ink-2">Duke ngarkuar…</div>;
  return <>{children}</>;
}
