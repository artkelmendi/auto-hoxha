import Link from "next/link";
import Photo from "@/components/Photo";
import Price from "@/components/Price";
import CarLogo from "@/components/CarLogo";
import { Truck, Wrench } from "@/components/Icons";
import { carName, fitMake, type Product } from "@/lib/data";

export function fitLabel(p: Product) {
  if (p.fits === "universal") return "Universale";
  const names = p.fits.map((k) => carName(k, true));
  const make = carName(p.fits[0].split("/")[0]);
  const sameMake = p.fits.every((k) => k.split("/")[0] === p.fits[0].split("/")[0]);
  return sameMake ? `${make} ${names.join(", ")}` : p.fits.map((k) => carName(k)).join(", ");
}

export default function ProductCard({ p, sizes = "(max-width: 700px) 78vw, 340px", reveal = true }: { p: Product; sizes?: string; reveal?: boolean }) {
  return (
    <Link href={`/katalogu/${p.slug}/`} className="card group h-full" data-reveal={reveal ? "" : undefined}>
      <div className={`card-img ${p.placeholders.includes("photo") || p.placeholders.includes("web-photo") ? "ph-box" : ""}`}>
        <Photo name={p.images[0]} alt={p.name} sizes={sizes} />
        <span className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {p.fast && (
            <span className="pbadge">
              <Truck width={14} /> 24–48h
            </span>
          )}
          {p.price?.fitting === "included" && (
            <span className="pbadge">
              <Wrench width={13} /> Me montim
            </span>
          )}
        </span>
      </div>
      <div className="p-4 md:p-[18px] flex flex-col gap-1.5 flex-1">
        <p className="flex items-center gap-2 font-mono text-[11.5px] uppercase tracking-[.05em] text-ink-2 min-w-0">
          {fitMake(p) && <CarLogo make={fitMake(p)!} size={16} className="text-ink" />}
          <span className="truncate">{fitLabel(p)}</span>
        </p>
        <h3 className="pname">{p.name}</h3>
        <div className="mt-auto pt-2">
          <Price price={p.price} placeholders={p.placeholders} note={p.priceNote} />
        </div>
      </div>
    </Link>
  );
}
