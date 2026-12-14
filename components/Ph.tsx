import type { ReactNode } from "react";

/**
  Marks anything not confirmed by the owner yet (list in PLACEHOLDERS.md). Invisible by default;
  add ?ph to the URL to see the dashed outlines and "?" tags.
*/
export default function Ph({ children, note = "Për t'u konfirmuar", tag = true }: { children: ReactNode; note?: string; tag?: boolean }) {
  return (
    <span className="ph" data-note={note}>
      {children}
      {tag && <span className="ph-tag">?</span>}
    </span>
  );
}
