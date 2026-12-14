import { SITE } from "@/lib/data";

/** wa.me link with a pre-filled message. Opens the WhatsApp app on phones. */
export function waLink(text?: string) {
  const base = `https://wa.me/${SITE.whatsapp}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export const telLink = `tel:${SITE.phoneIntl}`;

export const mapsLink = `https://www.google.com/maps/search/?api=1&query=${SITE.geo.lat},${SITE.geo.lng}`;
export const directionsLink = `https://www.google.com/maps/dir/?api=1&destination=${SITE.geo.lat},${SITE.geo.lng}`;
