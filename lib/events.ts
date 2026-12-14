"use client";

/* Global sheets are opened with window events, so any button anywhere can open them. */

export type OrderRequest = {
  /** product slug, or nothing for a general enquiry */
  product?: string;
  /** service slug: booking a job at the workshop */
  service?: string;
  mode?: "montim" | "poste";
  /** a general visit to the workshop, no product picked */
  booking?: boolean;
};

const ORDER = "hoxha:order";
const CAR = "hoxha:car";

export const openOrder = (req: OrderRequest = {}) => window.dispatchEvent(new CustomEvent(ORDER, { detail: req }));
export function onOrder(cb: (r: OrderRequest) => void) {
  const h = (e: Event) => cb((e as CustomEvent<OrderRequest>).detail);
  window.addEventListener(ORDER, h);
  return () => window.removeEventListener(ORDER, h);
}

export const openCarPicker = () => window.dispatchEvent(new Event(CAR));
export function onCarPicker(cb: () => void) {
  window.addEventListener(CAR, cb);
  return () => window.removeEventListener(CAR, cb);
}
