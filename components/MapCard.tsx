import mapJson from "@/content/map.json";
import { asset } from "@/lib/asset";
import { SITE } from "@/lib/data";
import { mapsLink } from "@/lib/order";

/* The OSM street map (static SVG, lazy) with his pin and the train station on top. */
export default function MapCard({ className = "" }: { className?: string }) {
  const { w, h, pin, station } = mapJson;
  const pct = (x: number, y: number) => ({ left: `${(x / w) * 100}%`, top: `${(y / h) * 100}%` });
  return (
    <a href={mapsLink} target="_blank" rel="noopener" className={`relative block overflow-hidden rounded-[var(--radius)] bg-mist group ${className}`} style={{ aspectRatio: `${w} / ${h}` }} aria-label="Hape vendndodhjen në Google Maps">
      <img src={asset("/img/map.svg")} alt="Harta: Auto Aksesorë Hoxha pranë stacionit të trenit në Elbasan" loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" width={w} height={h} />
      {station && (
        <span className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink text-white px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-[.05em] whitespace-nowrap" style={pct(station.x, station.y)}>
          Stacioni i trenit
        </span>
      )}
      <span className="absolute -translate-x-1/2 -translate-y-full" style={pct(pin.x, pin.y)}>
        <span className="map-pin relative flex flex-col items-center">
          <span className="rounded-[14px] bg-crimson text-white px-3 py-2 text-[13px] font-semibold shadow-[0_10px_24px_-10px_#4a0c13] whitespace-nowrap">{SITE.short}</span>
          <span className="w-3 h-3 bg-crimson rotate-45 -mt-1.5" />
          <span className="w-4 h-4 rounded-full bg-crimson border-[3px] border-white mt-1 shadow" />
        </span>
      </span>
    </a>
  );
}
