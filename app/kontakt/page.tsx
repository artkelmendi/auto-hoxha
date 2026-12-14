import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import MapCard from "@/components/MapCard";
import Ph from "@/components/Ph";
import { Clock, Instagram, Phone, Pin, TikTok, WhatsApp } from "@/components/Icons";
import { SITE } from "@/lib/data";
import { directionsLink, telLink, waLink } from "@/lib/order";

export const metadata: Metadata = {
  title: "Kontakt",
  description: "Auto Aksesorë Hoxha, pranë stacionit të trenit në Elbasan. Telefon dhe WhatsApp 069 660 0687.",
};

export default function Contact() {
  const cards = [
    { href: waLink(), icon: <WhatsApp width={26} />, t: "WhatsApp", d: "Porosi dhe pyetje", ext: true, red: true },
    { href: telLink, icon: <Phone width={26} />, t: SITE.phone, d: "Telefono" },
    { href: SITE.instagram, icon: <Instagram width={26} />, t: "Instagram", d: SITE.handle, ext: true },
    { href: SITE.tiktok, icon: <TikTok width={26} />, t: "TikTok", d: SITE.handle, ext: true },
  ];
  return (
    <>
      <PageHead crumbs={[{ href: "/kontakt/", label: "Kontakt" }]} title="Kontakt" lead="Na shkruaj, na telefono ose eja te punishtja, pranë stacionit të trenit në Elbasan." />
      <section className="wrap py-[clamp(48px,6vw,90px)]">
        <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
          {cards.map((c) => (
            <a key={c.t} href={c.href} target={c.ext ? "_blank" : undefined} rel={c.ext ? "noopener" : undefined} className={`card p-5 md:p-6 ${c.red ? "!bg-crimson text-white" : ""}`} data-reveal>
              <span className={`w-12 h-12 rounded-full grid place-items-center ${c.red ? "bg-white text-crimson" : "bg-bone"}`}>{c.icon}</span>
              <span className="display text-[20px] md:text-[22px] mt-5 break-words">{c.t}</span>
              <span className={`text-[14px] mt-1 ${c.red ? "text-white/80" : "text-ink-2"}`}>{c.d}</span>
            </a>
          ))}
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr] items-start mt-10">
          <div data-reveal>
            <MapCard />
          </div>
          <div className="grid gap-5">
            <div className="flex gap-3" data-reveal>
              <Pin width={24} className="text-crimson flex-none mt-0.5" />
              <div>
                <p className="font-semibold">{SITE.landmark}</p>
                <p className="text-ink-2">
                  <Ph note="Rruga sipas OpenStreetMap, pa konfirmuar">{SITE.street.value}</Ph>, {SITE.city}
                </p>
              </div>
            </div>
            <div className="flex gap-3" data-reveal>
              <Clock width={24} className="text-crimson flex-none mt-0.5" />
              <div>
                <p className="font-semibold">Orari</p>
                <p className="text-ink-2">
                  <Ph note="Orari i punës nuk është publikuar">Së shpejti. Para se të vish, na shkruaj.</Ph>
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 mt-2" data-reveal>
              <a className="btn btn-red" href={directionsLink} target="_blank" rel="noopener">
                <Pin /> Udhëzime në Google Maps
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
