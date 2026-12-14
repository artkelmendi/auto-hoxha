import { photo } from "@/lib/asset";

/** One of his photos, phone-sized twin picked via srcSet. Lazy unless `eager`. */
export default function Photo({
  name,
  alt,
  sizes,
  eager = false,
  className = "",
}: {
  name?: string;
  alt: string;
  sizes?: string;
  eager?: boolean;
  className?: string;
}) {
  if (!name) return <div className="no-photo">Foto së shpejti</div>;
  return (
    <img
      {...photo(name, sizes)}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      className={className}
    />
  );
}
