import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;
const S = (p: P) => ({ viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true, ...p });

export const WhatsApp = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.2.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.7-1.2 2.2 2.2 0 0 0 .2-1.2c-.1-.1-.3-.2-.5-.3Z" />
  </svg>
);
export const Phone = (p: P) => (
  <svg {...S(p)}><path d="M5 3h3.5l1.7 4.3-2.2 1.4a11 11 0 0 0 7.3 7.3l1.4-2.2L21 15.5V19a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z" /></svg>
);
export const Arrow = (p: P) => (
  <svg {...S(p)} className={`arrow ${p.className ?? ""}`}><path d="M4 12h15M13 6l6 6-6 6" /></svg>
);
export const Pin = (p: P) => (
  <svg {...S(p)}><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.6" /></svg>
);
export const Car = (p: P) => (
  <svg {...S(p)}><path d="M3 16v-3l2-5.2A2 2 0 0 1 6.9 6.5h10.2a2 2 0 0 1 1.9 1.3L21 13v3M3 16h18M3 16v2.5M21 16v2.5" /><circle cx="7.5" cy="13" r="1" /><circle cx="16.5" cy="13" r="1" /></svg>
);
export const Wrench = (p: P) => (
  <svg {...S(p)}><path d="M14.7 6.3a4 4 0 0 0 5 5L21 13l-8 8-3-3 8-8-1.3-1.3a4 4 0 0 1-5-5L13 2.4 9.6 5.8l.9 3.6 3.6.9 3.4-3.4" /><path d="M3 21l6-6" /></svg>
);
export const Box = (p: P) => (
  <svg {...S(p)}><path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5v-9Z" /><path d="M3 7.5 12 12l9-4.5M12 12v9M7.5 5.3l9 4.5" /></svg>
);
export const Close = (p: P) => (
  <svg {...S(p)}><path d="M6 6l12 12M18 6 6 18" /></svg>
);
export const Check = (p: P) => (
  <svg {...S(p)}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
);
export const Shield = (p: P) => (
  <svg {...S(p)}><path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6L12 3Z" /><path d="m8.8 12 2.2 2.2 4.4-4.4" /></svg>
);
export const Clock = (p: P) => (
  <svg {...S(p)}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
);
export const Plus = (p: P) => (
  <svg {...S(p)}><path d="M12 5v14M5 12h14" /></svg>
);
export const Swap = (p: P) => (
  <svg {...S(p)}><path d="m8 7-4 5 4 5M16 7l4 5-4 5" /></svg>
);
export const Instagram = (p: P) => (
  <svg {...S(p)}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.3" cy="6.7" r=".6" fill="currentColor" /></svg>
);
export const TikTok = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <path d="M16.6 3c.3 2.2 1.6 3.6 3.9 3.8v3.1a7 7 0 0 1-3.9-1.2v6.2A5.9 5.9 0 1 1 10.7 9v3.2a2.8 2.8 0 1 0 2.8 2.8V3h3.1Z" />
  </svg>
);
export const Search = (p: P) => (
  <svg {...S(p)}><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
);
export const Cash = (p: P) => (
  <svg {...S(p)}><rect x="2.5" y="6" width="19" height="12" rx="2.5" /><circle cx="12" cy="12" r="2.6" /><path d="M6 9.5v.01M18 14.5v.01" /></svg>
);
export const Truck = (p: P) => (
  <svg {...S(p)}><path d="M3 6h11v10H3zM14 9h4l3 3.5V16h-7" /><circle cx="7" cy="17.5" r="1.8" /><circle cx="17.5" cy="17.5" r="1.8" /></svg>
);
export const Chat = (p: P) => (
  <svg {...S(p)}><path d="M4 5h16v11H9l-5 4z" /><path d="M8 10h8M8 13h5" /></svg>
);
export const Bolt = (p: P) => (
  <svg {...S(p)}><path d="M13 3 5 13h6l-1 8 8-10h-6z" /></svg>
);
