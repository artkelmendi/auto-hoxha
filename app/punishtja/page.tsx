import type { Metadata } from "next";
import Link from "next/link";
import PageHead from "@/components/PageHead";
import Photo from "@/components/Photo";
import PhotoCredit from "@/components/PhotoCredit";
import { ServicePrice } from "@/components/Price";
import Ph from "@/components/Ph";
import OrderButton from "@/components/OrderButton";
import { Arrow, Check, Phone, Wrench } from "@/components/Icons";
import { SERVICES, SITE } from "@/lib/data";
import { telLink } from "@/lib/order";

export const metadata: Metadata = {
  title: "Punishtja",
  description: "Montim drite ambienti, veshje me karbon dhe piano black, errësim dhe riparim fenerësh, montim body kit e difuzorësh. Punishte pranë stacionit të trenit, Elbasan.",
};

export default function Workshop() {
  return (
    <>
      <PageHead
        crumbs={[{ href: "/punishtja/", label: "Punishtja" }]}
        title="Punishtja"
        lead="Pjesët i montojmë vetë, te punishtja jonë pranë stacionit të trenit në Elbasan. Rezervo takimin dhe sill makinën."
      >
        <div className="mt-7 flex flex-wrap gap-3">
          <OrderButton className="btn btn-white" req={{ booking: true }}>
            <Wrench /> Rezervo takimin
          </OrderButton>
          <a className="btn btn-ghost-white" href={telLink}>
            <Phone /> {SITE.phone}
          </a>
        </div>
      </PageHead>

      <section className="wrap py-[clamp(56px,7vw,110px)] grid gap-[clamp(56px,7vw,110px)]">
        {SERVICES.map((s, k) => (
          <article key={s.slug} id={s.slug} className="scroll-mt-28 grid gap-7 md:gap-12 md:grid-cols-2 items-center">
            <div className={`grid gap-3 ${s.images.length > 1 ? "grid-cols-[1.5fr_1fr]" : ""} ${k % 2 ? "md:order-2" : ""}`} data-reveal="frame">
              {s.images.length ? (
                <>
                  <div className={`rounded-[var(--radius)] overflow-hidden bg-mist ${s.images.length > 1 ? "aspect-[4/4.6]" : "aspect-[3/2]"}`}>
                    <Photo name={s.images[0]} alt={s.name} sizes="(max-width: 768px) 60vw, 30vw" className="w-full h-full object-cover" />
                  </div>
                  {s.images.length > 1 && (
                    <div className="grid gap-3">
                      {s.images.slice(1, 3).map((n) => (
                        <div key={n} className="rounded-[var(--radius)] overflow-hidden bg-mist">
                          <Photo name={n} alt={s.name} sizes="(max-width: 768px) 35vw, 18vw" className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                  )}
                  {s.placeholders.includes("web-photo") && <PhotoCredit images={s.images} className="col-span-full" />}
                </>
              ) : (
                <div className="red-band rounded-[var(--radius)] aspect-[4/3] grid place-items-center ph-box">
                  <span className="text-center">
                    <Wrench width={56} height={56} className="mx-auto opacity-85" />
                    <span className="block mt-3 font-mono text-[12px] uppercase tracking-[.06em] text-white/75">Foto së shpejti</span>
                  </span>
                </div>
              )}
            </div>
            <div>
              <p className="font-mono text-[12px] text-crimson" data-reveal>{String(k + 1).padStart(2, "0")}</p>
              <h2 className="display h-sec mt-2" data-reveal>{s.name}</h2>
              <p className="lead text-ink-2 mt-4" data-reveal>{s.summary}</p>
              <ul className="mt-5 grid gap-2.5" data-reveal>
                {s.points.map((d) => (
                  <li key={d} className="flex gap-2.5">
                    <Check width={20} className="text-crimson flex-none mt-0.5" /> {d}
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[15px]" data-reveal>
                <span className="font-semibold">
                  <ServicePrice s={s} />
                </span>
                <span className="text-ink-2">
                  <Ph note="Sa zgjat puna">Kohëzgjatja: pyet</Ph>
                </span>
              </div>
              <div className="mt-7 flex flex-wrap gap-3" data-reveal>
                <OrderButton className="btn btn-red" req={{ service: s.slug }}>
                  <Wrench /> Rezervo
                </OrderButton>
                {s.product && (
                  <Link className="btn btn-line" href={`/katalogu/${s.product}/`}>
                    Shiko kitin <Arrow />
                  </Link>
                )}
              </div>
            </div>
          </article>
        ))}
      </section>

      <section className="bg-bone py-[clamp(56px,7vw,100px)]">
        <div className="wrap grid gap-8 md:grid-cols-[1fr_auto] items-center">
          <div>
            <h2 className="display h-sec" data-reveal>Rezervo takimin tënd.</h2>
            <p className="lead text-ink-2 mt-3 max-w-[48ch]" data-reveal>
              Një telefonatë larg ndryshimit. Na thuaj makinën dhe çfarë do, të japim çmimin dhe ditën.
            </p>
          </div>
          <div className="flex flex-wrap gap-3" data-reveal>
            <OrderButton className="btn btn-red" req={{ booking: true }}>
              <Wrench /> Rezervo në WhatsApp
            </OrderButton>
            <a className="btn btn-line" href={telLink}>
              <Phone /> Telefono
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
