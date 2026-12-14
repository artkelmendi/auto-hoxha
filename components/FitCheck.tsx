"use client";

import { useMyCar } from "@/lib/my-car";
import { openCarPicker } from "@/lib/events";
import { carName, fits, getProduct } from "@/lib/data";
import { Car, Check } from "@/components/Icons";

export default function FitCheck({ slug }: { slug: string }) {
  const car = useMyCar();
  const p = getProduct(slug)!;
  if (!car) {
    return (
      <button className="flex items-center gap-2.5 text-[15px] font-semibold text-crimson underline underline-offset-4" onClick={openCarPicker}>
        <Car width={20} /> Kontrollo nëse i shkon makinës tënde
      </button>
    );
  }
  const ok = fits(p, car);
  return (
    <div className={`flex items-start gap-2.5 rounded-[14px] px-3.5 py-2.5 text-[15px] ${ok ? "bg-[#e8f6ec] text-[#14532d]" : "bg-bone text-ink"}`}>
      {ok ? <Check width={20} className="flex-none mt-0.5" /> : <Car width={20} className="flex-none mt-0.5" />}
      <span>
        {ok ? (p.fits === "universal" ? "Universale, " : "I shkon ") : "Nuk e kemi të shënuar për "}
        <b>{carName(car)}</b>
        {ok ? (p.fits === "universal" ? " pyet për detajet." : ".") : ". Pyet gjithsesi."}{" "}
        <button className="underline underline-offset-4" onClick={openCarPicker}>
          Ndrysho
        </button>
      </span>
    </div>
  );
}
