import CREDITS from "@/content/photo-credits.json";

type Credit = { title: string; author: string; license: string; licenseUrl: string; source: string; changes?: string };
const ALL = CREDITS as Record<string, Credit>;

/** Author and licence for the free web photos standing in for his own (the licences ask for it). */
export default function PhotoCredit({ images, className = "" }: { images: string[]; className?: string }) {
  const list = images.map((n) => ALL[n]).filter(Boolean);
  if (!list.length) return null;
  return (
    <p className={`text-[12.5px] text-ink-3 leading-relaxed ${className}`}>
      Foto{" "}
      {list.map((c, i) => (
        <span key={c.source}>
          {i ? "; " : ""}
          <a className="underline underline-offset-2 hover:text-ink" href={c.source} target="_blank" rel="noopener">
            {c.author}
          </a>
          ,{" "}
          <a className="underline underline-offset-2 hover:text-ink" href={c.licenseUrl} target="_blank" rel="noopener license">
            {c.license}
          </a>
          {c.changes ? ` (${c.changes})` : ""}
        </span>
      ))}
    </p>
  );
}
