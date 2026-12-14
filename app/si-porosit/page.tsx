import type { Metadata } from "next";
import Link from "next/link";
import PageHead from "@/components/PageHead";
import Ph from "@/components/Ph";
import OrderButton from "@/components/OrderButton";
import { Arrow, Box, Car, Cash, Plus, Shield, WhatsApp, Wrench } from "@/components/Icons";
import { SITE } from "@/lib/data";

export const metadata: Metadata = {
  title: "Si porosit",
  description: "Zgjidh pjesën, shtyp Porosit dhe mesazhi në WhatsApp shkruhet vetë. Montim te punishtja në Elbasan ose transport në gjithë Shqipërinë.",
};

const STEPS = [
  { i: <Car width={24} />, t: "Zgjidh makinën", d: "Në katalog shtyp “Zgjidh makinën tënde”. Të shfaqen vetëm pjesët që i shkojnë. Telefoni e mban mend për herën tjetër." },
  { i: <Arrow width={24} />, t: "Gjej pjesën", d: "Çdo pjesë ka çmimin në Lekë. Kur çmimi s’është shënuar, na e pyet." },
  { i: <WhatsApp width={24} />, t: "Shtyp “Porosit në WhatsApp”", d: "Zgjidh: me montim te punishtja ose me postë. Mesazhi me pjesën, çmimin dhe makinën shkruhet vetë; ti vetëm e dërgon." },
  { i: <Wrench width={24} />, t: "Ne të përgjigjemi", d: "Të konfirmojmë çmimin dhe ditën e montimit, ose dërgesën me postë." },
];

export default function HowToOrder() {
  return (
    <>
      <PageHead
        crumbs={[{ href: "/si-porosit/", label: "Si porosit" }]}
        title="Si porosit"
        lead="Pa llogari dhe pa formularë. Gjithçka kalon nga WhatsApp, siç e ke zakon."
      >
        <div className="mt-7 flex flex-wrap gap-3">
          <Link className="btn btn-white" href="/katalogu/">
            Shiko katalogun <Arrow />
          </Link>
        </div>
      </PageHead>

      <section className="wrap py-[clamp(56px,7vw,100px)]">
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, k) => (
            <li key={s.t} className="card p-6" data-reveal>
              <div className="flex items-center justify-between">
                <span className="display text-[48px] leading-none text-crimson">{k + 1}</span>
                <span className="w-11 h-11 rounded-full bg-bone grid place-items-center">{s.i}</span>
              </div>
              <h2 className="display text-[21px] mt-5">{s.t}</h2>
              <p className="text-ink-2 mt-2 text-[15px]">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-bone py-[clamp(56px,7vw,100px)]">
        <div className="wrap grid gap-4 md:grid-cols-2">
          <div className="card p-7" data-reveal>
            <Wrench width={28} className="text-crimson" />
            <h2 className="display text-[26px] mt-4">Montim te punishtja</h2>
            <p className="text-ink-2 mt-3">
              Sill makinën te punishtja, {SITE.landmark.toLowerCase()} në {SITE.city}. Rezervo më parë që të të presim me pjesën gati.
            </p>
            <p className="mt-4 text-[15px]">
              <Ph note="Orari i punës">Orari: së shpejti</Ph>
            </p>
          </div>
          <div className="card p-7" data-reveal>
            <Box width={28} className="text-crimson" />
            <h2 className="display text-[26px] mt-4">Dërgesa me postë</h2>
            <p className="text-ink-2 mt-3">{SITE.delivery.area}. Pjesët i paketojmë dhe i dërgojmë me postë.</p>
            <ul className="mt-4 grid gap-1.5 text-[15px]">
              <li>
                Kostoja: <Ph note="Kostoja e dërgesës">pyet në WhatsApp</Ph>
              </li>
              <li>
                Koha: <Ph note="Sa ditë zgjat dërgesa">pyet në WhatsApp</Ph>
              </li>
            </ul>
          </div>
          <div className="card p-7" data-reveal>
            <Cash width={28} className="text-crimson" />
            <h2 className="display text-[26px] mt-4">Pagesa</h2>
            <p className="text-ink-2 mt-3">
              <Ph note="Mënyrat e pagesës: cash, në dorëzim, bankë?">Mënyrat e pagesës do të shtohen së shpejti.</Ph>
            </p>
            <p className="text-ink-2 mt-3 text-[15px]">Të gjitha çmimet janë në Lekë.</p>
          </div>
          <div className="card p-7" data-reveal>
            <Shield width={28} className="text-crimson" />
            <h2 className="display text-[26px] mt-4">Garancia</h2>
            <ul className="text-ink-2 mt-3 grid gap-1.5">
              <li>Dritë ambienti: garanci e përhershme</li>
              <li>Llamba ksenon D3S: garanci 1 vit</li>
              <li>
                Pjesët e tjera: <Ph note="Garancia për pjesët e tjera">pyet në WhatsApp</Ph>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="wrap py-[clamp(56px,7vw,100px)] grid gap-10 md:grid-cols-[1fr_1.4fr]">
        <div>
          <h2 className="display h-sec" data-reveal>Pyetje të shpeshta</h2>
          <OrderButton className="btn btn-red mt-7" req={{}}>
            <WhatsApp /> Pyet diçka tjetër
          </OrderButton>
        </div>
        <div className="grid gap-3">
          {[
            { q: "Nuk e gjej pjesën për makinën time.", a: "Katalogu ka vetëm një pjesë të asaj që sjellim. Na shkruaj makinën dhe pjesën, të themi nëse e kemi ose kur vjen." },
            { q: "A mund ta blej pjesën pa montim?", a: "Po. Në porosi zgjidh “Me postë” dhe ta dërgojmë kudo në Shqipëri." },
            { q: "Sa zgjat montimi i dritës së ambientit?", a: <Ph note="Kohëzgjatja e montimit">Pyet në WhatsApp, të themi ditën dhe orën.</Ph> },
            { q: "A mund ta kthej pjesën?", a: <Ph note="Politika e kthimit">Kushtet e kthimit do të shtohen së shpejti.</Ph> },
          ].map((f) => (
            <details key={f.q} className="faq rounded-[18px] bg-white border border-line px-5 py-4">
              <summary className="flex items-center justify-between gap-4 font-semibold text-[17px]">
                {f.q}
                <Plus width={22} className="pm flex-none text-crimson" />
              </summary>
              <p className="text-ink-2 mt-3">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
