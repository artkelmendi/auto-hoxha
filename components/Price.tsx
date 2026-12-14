import { lek, type Price as P, type Service } from "@/lib/data";
import Ph from "@/components/Ph";

/** Price in Lekë only. No price yet -> "Çmimi në WhatsApp", marked as placeholder. */
export default function Price({ price, placeholders = [], size = "md", note }: { price: P; placeholders?: string[]; size?: "md" | "lg"; note?: string }) {
  const big = size === "lg";
  if (!price) {
    return (
      <div className={big ? "text-[22px] font-semibold" : "text-[15px] font-semibold"}>
        <Ph note="Çmimi nuk është publikuar">Çmimi në WhatsApp</Ph>
      </div>
    );
  }
  const value = (
    <span className={`${big ? "display text-[clamp(30px,3.2vw,40px)]" : "font-bold text-[18px] tracking-[-0.01em]"} whitespace-nowrap`}>{lek(price.lek)}</span>
  );
  return (
    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
      {placeholders.includes("price") ? <Ph note={note ?? "Çmim nga një postim i vjetër"}>{value}</Ph> : value}
    </div>
  );
}

export function FittingNote({ price, placeholders = [] }: { price: P; placeholders?: string[] }) {
  if (price?.fitting === "included") return <span className="text-crimson font-semibold">Me montim te punishtja</span>;
  const t = "Montimi: pyet për çmimin";
  return placeholders.includes("fitting") ? <Ph note="Çmimi i montimit">{t}</Ph> : <span>{t}</span>;
}

/** "nga 6.000 Lekë" for a service; sample prices stay marked. */
export function ServicePrice({ s }: { s: Service }) {
  if (!s.price) return <Ph note="Çmimi i shërbimit">Çmimi sipas makinës</Ph>;
  const t = (
    <span className="text-crimson">
      {s.price.from ? "nga " : ""}
      {lek(s.price.lek)}
      {s.product ? " me kit" : ""}
    </span>
  );
  return s.placeholders.includes("price") ? <Ph note={s.priceDummy ? "Çmim shembull, jo nga dyqani" : "Çmimi i shërbimit"}>{t}</Ph> : t;
}
