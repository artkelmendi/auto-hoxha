"use client";

import ProductCard from "@/components/ProductCard";
import { PRODUCTS } from "@/lib/data";
import { useLive } from "@/lib/live";

/* "Më të kërkuarat": products marked featured, refreshed from Supabase after load (lib/live.ts). */
export default function Featured() {
  useLive();
  return (
    <>
      {PRODUCTS.filter((p) => p.featured).map((p) => (
        <div key={p.slug} className="snap-start flex-none w-[78vw] max-w-[340px] md:w-auto md:max-w-none">
          <ProductCard p={p} />
        </div>
      ))}
    </>
  );
}
