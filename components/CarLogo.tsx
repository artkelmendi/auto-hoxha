import { CAR_LOGOS } from "@/lib/car-logos";

/** Make mark ("audi", "mercedes-benz", "bmw", "volkswagen"); inherits the text colour. */
export default function CarLogo({ make, size = 22, className = "" }: { make: string; size?: number; className?: string }) {
  const l = CAR_LOGOS[make];
  if (!l) return null;
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" fillRule="evenodd" className={`flex-none ${className}`} role="img" aria-label={l.title}>
      <path d={l.path} />
    </svg>
  );
}
