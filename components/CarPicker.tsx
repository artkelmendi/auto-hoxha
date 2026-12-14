"use client";

import { useEffect, useState } from "react";
import { onCarPicker } from "@/lib/events";
import { useMyCar, setMyCar, getMyCar } from "@/lib/my-car";
import { MAKES } from "@/lib/data";
import { lockScroll } from "@/lib/motion";
import { Close } from "@/components/Icons";
import CarLogo from "@/components/CarLogo";

/** "Cila është makina jote?" — pick once, the catalogue and order messages use it. */
export default function CarPicker() {
  const myCar = useMyCar();
  const [open, setOpen] = useState(false);
  const [make, setMake] = useState(MAKES[0].slug);

  useEffect(
    () =>
      onCarPicker(() => {
        setMake((getMyCar() ?? "").split("/")[0] || MAKES[0].slug);
        setOpen(true);
      }),
    [],
  );
  useEffect(() => {
    if (!open) return;
    lockScroll(true);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      lockScroll(false);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const pick = (key: string | null) => {
    setMyCar(key);
    setOpen(false);
  };
  const m = MAKES.find((x) => x.slug === make)!;
  const t = open ? 0 : -1;

  return (
    <>
      <div className={`sheet-backdrop ${open ? "is-open" : ""}`} onClick={() => setOpen(false)} aria-hidden />
      <div className={`sheet ${open ? "is-open" : ""}`} role="dialog" aria-modal="true" aria-labelledby="car-title" aria-hidden={!open}>
        <div className="grab" />
        <div className="flex items-center justify-between gap-3">
          <h2 id="car-title" className="display text-[26px]">Cila është makina jote?</h2>
          <button className="w-10 h-10 rounded-full grid place-items-center bg-bone flex-none" aria-label="Mbyll" onClick={() => setOpen(false)} tabIndex={t}>
            <Close width={20} />
          </button>
        </div>
        <p className="text-ink-2 text-[15px] mt-1.5">Të tregojmë vetëm pjesët që i shkojnë.</p>
        <div className="scroller bleed mt-5" role="tablist" aria-label="Marka">
          {MAKES.map((x) => (
            <button key={x.slug} role="tab" aria-selected={make === x.slug} className={`chip ${make === x.slug ? "is-on" : ""}`} onClick={() => setMake(x.slug)} tabIndex={t}>
              <CarLogo make={x.slug} size={20} />
              {x.name}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2 mt-4">
          {m.models.map((md) => {
            const key = `${m.slug}/${md.slug}`;
            return (
              <button key={key} className="opt !py-3 justify-between" aria-pressed={myCar === key} onClick={() => pick(key)} tabIndex={t}>
                <b className="text-[15px]">{md.name}</b>
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 mt-5">
          <button className="btn btn-line btn-sm" onClick={() => pick(m.slug)} tabIndex={t}>
            Çdo {m.name}
          </button>
          {myCar && (
            <button className="text-[14px] font-semibold underline underline-offset-4 text-ink-2" onClick={() => pick(null)} tabIndex={t}>
              Hiq makinën
            </button>
          )}
        </div>
        <p className="text-[13px] text-ink-3 mt-5">Makina jote nuk është këtu? Na shkruaj në WhatsApp, shumë pjesë i porosisim.</p>
      </div>
    </>
  );
}
