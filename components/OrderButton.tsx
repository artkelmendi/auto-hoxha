"use client";

import type { ReactNode } from "react";
import { openOrder, type OrderRequest } from "@/lib/events";

export default function OrderButton({ req, className, children }: { req: OrderRequest; className?: string; children: ReactNode }) {
  return (
    <button type="button" className={className} onClick={() => openOrder(req)}>
      {children}
    </button>
  );
}
