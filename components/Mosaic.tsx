import Photo from "@/components/Photo";

/** Up to three photos side by side in one frame: a big one and two stacked. */
export default function Mosaic({ images, alt, wide = "33vw" }: { images: string[]; alt: string; wide?: string }) {
  const list = images.slice(0, 3);
  return (
    <div className="mosaic" data-n={list.length}>
      {list.map((n, i) => (
        <div key={n}>
          <Photo name={n} alt={i ? "" : alt} sizes={i ? `(max-width: 640px) 34vw, calc(${wide} * .4)` : `(max-width: 640px) 56vw, calc(${wide} * .6)`} />
        </div>
      ))}
    </div>
  );
}
