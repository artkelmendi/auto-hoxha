"use client";

import { useEffect, useRef, useState } from "react";
import { onOrder, type OrderRequest } from "@/lib/events";
import { setMyCar, getMyCar } from "@/lib/my-car";
import { MAKES, SERVICES, SITE, carName, fits, getProduct, lek } from "@/lib/data";
import { asset, img as imgSrc } from "@/lib/asset";
import { waLink, telLink } from "@/lib/order";
import { lockScroll } from "@/lib/motion";
import { Box, Close, WhatsApp, Wrench } from "@/components/Icons";

/*
  The order flow: one sheet, three short choices, then WhatsApp opens with the whole
  message written. Montim or postë (1 tap) -> car, prefilled from "Makina ime" -> send.
*/
export default function OrderSheet() {
  const [open, setOpen] = useState(false);
  const [req, setReq] = useState<OrderRequest>({});
  const [mode, setMode] = useState<"montim" | "poste">("montim");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [other, setOther] = useState("");
  const [year, setYear] = useState("");
  const [city, setCity] = useState("");
  const [name, setName] = useState("");
  const firstBtn = useRef<HTMLButtonElement>(null);

  useEffect(
    () =>
      onOrder((r) => {
        // prefill the car from "Makina ime"
        const [mk = "", md = ""] = (getMyCar() ?? "").split("/");
        setMake(mk);
        setModel(md);
        setReq(r);
        setMode(r.mode ?? "montim");
        setOpen(true);
      }),
    [],
  );

  useEffect(() => {
    if (!open) return;
    lockScroll(true);
    const t = setTimeout(() => firstBtn.current?.focus({ preventScroll: true }), 60);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      lockScroll(false);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const product = req.product ? getProduct(req.product) : undefined;
  const service = req.service ? SERVICES.find((s) => s.slug === req.service) : undefined;
  const isService = !!service || !!req.booking;
  const makeObj = MAKES.find((m) => m.slug === make);
  const carKey = make && make !== "tjeter" ? (model ? `${make}/${model}` : make) : null;
  const carText = make === "tjeter" ? other.trim() : carKey ? carName(carKey) : "";
  const mismatch = !!product && !!carKey && !!model && !fits(product, carKey);

  const message = (() => {
    const lines = ["Përshëndetje Auto Hoxha!"];
    if (product) {
      lines.push(`Dua: ${product.name}`);
      // a sample price never goes into the message to the shop
      if (product.price && !product.priceDummy) lines.push(`Çmimi në faqe: ${lek(product.price.lek)}`);
    } else if (service) {
      lines.push(`Dua të rezervoj: ${service.name}`);
    } else if (req.booking) {
      lines.push("Dua të rezervoj një takim te punishtja.");
    } else {
      lines.push("Kam një pyetje për makinën time.");
    }
    if (carText) lines.push(`Makina: ${carText}${year ? ` (${year})` : ""}`);
    if (!isService) lines.push(mode === "montim" ? "Si: me montim te punishtja" : `Si: me postë${city.trim() ? ` në ${city.trim()}` : ""}`);
    if (name.trim()) lines.push(`Emri: ${name.trim()}`);
    if (product && typeof window !== "undefined") lines.push(window.location.origin + asset(`/katalogu/${product.slug}/`));
    return lines.join("\n");
  })();

  const send = () => {
    if (carKey) setMyCar(carKey);
    setTimeout(() => setOpen(false), 300);
  };

  const img = product?.images[0] ?? service?.images[0];

  return (
    <>
      <div className={`sheet-backdrop ${open ? "is-open" : ""}`} onClick={() => setOpen(false)} aria-hidden />
      <div className={`sheet !pb-0 ${open ? "is-open" : ""}`} role="dialog" aria-modal="true" aria-labelledby="order-title" aria-hidden={!open}>
        <div className="grab" />
        <div className="flex items-start gap-3.5">
          {img && (
            <div className="w-[64px] h-[64px] rounded-[16px] overflow-hidden flex-none bg-mist">
              <img src={imgSrc(img, "-xs")} alt="" width={64} height={64} className="w-full h-full object-cover" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="eyebrow red text-ink-2">{isService ? "Te punishtja në Elbasan" : product ? "Porosit në WhatsApp" : "Pyet në WhatsApp"}</p>
            <h2 id="order-title" className="display text-[22px] mt-1.5 leading-[1.1]">
              {product?.name ?? service?.name ?? (req.booking ? "Rezervo një takim" : "Na trego çfarë të duhet")}
            </h2>
            {(product?.price ?? service?.price) && (
              <p className="text-[14px] text-ink-2 mt-1">
                {service?.price?.from && !product ? "nga " : ""}
                {lek((product?.price ?? service?.price)!.lek)}
              </p>
            )}
          </div>
          <button className="w-10 h-10 rounded-full grid place-items-center bg-bone flex-none" aria-label="Mbyll" onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>
            <Close width={20} />
          </button>
        </div>

        {!isService && (
          <fieldset className="mt-6">
            <legend className="font-semibold text-[15px] mb-2.5">
              <span className="text-crimson font-mono text-[12px] mr-2">1</span>Si e do?
            </legend>
            <div className="grid gap-2">
              <button ref={firstBtn} type="button" className="opt" aria-pressed={mode === "montim"} onClick={() => setMode("montim")} tabIndex={open ? 0 : -1}>
                <span className="ico"><Wrench /></span>
                <span>
                  <b className="block">Me montim te punishtja</b>
                  <span className="text-[14px] text-ink-2">E sjell makinën në Elbasan, e montojmë ne</span>
                </span>
              </button>
              <button type="button" className="opt" aria-pressed={mode === "poste"} onClick={() => setMode("poste")} tabIndex={open ? 0 : -1}>
                <span className="ico"><Box /></span>
                <span>
                  <b className="block">Me postë</b>
                  <span className="text-[14px] text-ink-2">Dërgim në gjithë Shqipërinë</span>
                </span>
              </button>
            </div>
          </fieldset>
        )}

        <fieldset className="mt-6">
          <legend className="font-semibold text-[15px] mb-2.5">
            <span className="text-crimson font-mono text-[12px] mr-2">{isService ? 1 : 2}</span>Makina jote
          </legend>
          <div className="grid grid-cols-2 gap-2">
            <div className="field">
              <label htmlFor="o-make">Marka</label>
              <select id="o-make" className="input" value={make} onChange={(e) => { setMake(e.target.value); setModel(""); }} tabIndex={open ? 0 : -1}>
                <option value="">Zgjidh</option>
                {MAKES.map((m) => (
                  <option key={m.slug} value={m.slug}>{m.name}</option>
                ))}
                <option value="tjeter">Tjetër</option>
              </select>
            </div>
            {make === "tjeter" ? (
              <div className="field">
                <label htmlFor="o-other">Cila makinë?</label>
                <input id="o-other" className="input" value={other} onChange={(e) => setOther(e.target.value)} placeholder="p.sh. Toyota RAV4" tabIndex={open ? 0 : -1} />
              </div>
            ) : (
              <div className="field">
                <label htmlFor="o-model">Modeli</label>
                <select id="o-model" className="input" value={model} onChange={(e) => setModel(e.target.value)} disabled={!makeObj} tabIndex={open ? 0 : -1}>
                  <option value="">{makeObj ? "Zgjidh" : "—"}</option>
                  {makeObj?.models.map((m) => (
                    <option key={m.slug} value={m.slug}>{m.name}</option>
                  ))}
                </select>
              </div>
            )}
            <div className="field">
              <label htmlFor="o-year">Viti (opsionale)</label>
              <input id="o-year" className="input" inputMode="numeric" maxLength={4} value={year} onChange={(e) => setYear(e.target.value.replace(/\D/g, ""))} placeholder="p.sh. 2012" tabIndex={open ? 0 : -1} />
            </div>
            {mode === "poste" && !isService ? (
              <div className="field">
                <label htmlFor="o-city">Qyteti</label>
                <input id="o-city" className="input" value={city} onChange={(e) => setCity(e.target.value)} placeholder="p.sh. Tiranë" tabIndex={open ? 0 : -1} />
              </div>
            ) : (
              <div className="field">
                <label htmlFor="o-name">Emri (opsionale)</label>
                <input id="o-name" className="input" value={name} onChange={(e) => setName(e.target.value)} tabIndex={open ? 0 : -1} />
              </div>
            )}
          </div>
          {mismatch && (
            <p className="mt-3 text-[14px] rounded-[12px] bg-bone text-ink px-3.5 py-2.5">
              Nuk e kemi të shënuar për {carName(carKey!)}. Pyet gjithsesi, mund ta gjejmë.
            </p>
          )}
        </fieldset>

        <div className="mt-6 rounded-[16px] bg-bone px-4 py-3.5">
          <p className="font-mono text-[11px] uppercase tracking-[.06em] text-ink-2 mb-1.5">Mesazhi që do dërgosh</p>
          <p className="text-[14px] whitespace-pre-line leading-[1.5] break-words">{message}</p>
        </div>

        {/* stays at the bottom of the sheet, so the send button is always one tap away */}
        <div className="sticky bottom-0 -mx-[22px] mt-4 px-[22px] pt-3 pb-[calc(14px+env(safe-area-inset-bottom))] bg-paper border-t border-line">
          <a className="btn btn-red btn-block" href={waLink(message)} target="_blank" rel="noopener" onClick={send} tabIndex={open ? 0 : -1}>
            <WhatsApp /> Dërgo në WhatsApp
          </a>
          <p className="text-center text-[14px] text-ink-2 mt-2.5">
            ose telefono{" "}
            <a className="font-semibold text-ink underline underline-offset-4" href={telLink} tabIndex={open ? 0 : -1}>
              {SITE.phone}
            </a>
          </p>
        </div>
      </div>
    </>
  );
}
