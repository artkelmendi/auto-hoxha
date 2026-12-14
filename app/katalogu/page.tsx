import type { Metadata } from "next";
import { Suspense } from "react";
import PageHead from "@/components/PageHead";
import Catalogue from "@/components/Catalogue";

export const metadata: Metadata = {
  title: "Katalogu",
  description: "Dritë ambienti, body kit, difuzorë, buzë, spoilerë, fenerë dhe aksesorë për Audi, Mercedes-Benz, BMW dhe Volkswagen. Porosi në WhatsApp.",
};

export default function CataloguePage() {
  return (
    <>
      <PageHead clean crumbs={[{ href: "/katalogu/", label: "Katalogu" }]} title="Katalogu" />
      <div className="pt-6" />
      <Suspense fallback={<div className="wrap py-16 text-ink-2">Duke ngarkuar…</div>}>
        <Catalogue />
      </Suspense>
    </>
  );
}
