"use client";

import { useEffect, useState } from "react";
import { openOrder } from "@/lib/events";
import { WhatsApp } from "@/components/Icons";

/** Phone-only bar with the price and the order button, once the main button scrolls away. */
export default function BuyBar({ slug, price }: { slug: string; price: string }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const target = document.getElementById("order-main");
    if (!target) return;
    const io = new IntersectionObserver(([e]) => setOn(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(target);
    return () => io.disconnect();
  }, []);
  return (
    <div className={`buy-bar ${on ? "is-on" : ""}`} aria-hidden={!on}>
      <div className="flex items-center gap-3">
        <div className="min-w-0">
          <p className="display text-[20px] whitespace-nowrap">{price}</p>
        </div>
        <button className="btn btn-red btn-sm ml-auto !h-12" onClick={() => openOrder({ product: slug })} tabIndex={on ? 0 : -1}>
          <WhatsApp /> Porosit
        </button>
      </div>
    </div>
  );
}
