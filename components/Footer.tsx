import { ConsentLink } from "./Consent";
import Link from "next/link";
import { NAV } from "@/components/nav";
import CarLogo from "@/components/CarLogo";
import { WhatsApp, Phone, Instagram, TikTok, Pin } from "@/components/Icons";
import { asset } from "@/lib/asset";
import { MAKES, SITE } from "@/lib/data";
import { waLink, telLink, mapsLink } from "@/lib/order";
import DevartLine from "./DevartLine";

export default function Footer() {
  return (
    <footer className="red-band on-red mt-auto">
      <div className="wrap py-9 md:py-10 grid gap-7 md:grid-cols-[auto_1fr_auto] md:items-center md:gap-10">
        <Link href="/" className="flex items-center gap-3.5" aria-label={`${SITE.name}, kreu`}>
          <span className="logo-chip !w-[54px] !h-[54px] !rounded-[14px]">
            <img src={asset("/brand/auto-hoxha-logo.svg")} alt="" width={46} height={46} />
          </span>
          <span className="leading-tight">
            <b className="display text-[19px] block">{SITE.name}</b>
            <span className="text-[13px] text-white/70">{SITE.slogan}</span>
          </span>
        </Link>

        <nav aria-label="Faqet" className="flex flex-wrap gap-x-6 gap-y-2 text-[15px] md:justify-center">
          {NAV.map((n) => (
            <Link key={n.href} className="hover:underline underline-offset-4" href={n.href}>
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a className="foot-ic" href={waLink()} target="_blank" rel="noopener" aria-label="WhatsApp">
            <WhatsApp width={19} />
          </a>
          <a className="foot-ic" href={SITE.instagram} target="_blank" rel="noopener" aria-label={`Instagram ${SITE.handle}`}>
            <Instagram width={19} />
          </a>
          <a className="foot-ic" href={SITE.tiktok} target="_blank" rel="noopener" aria-label={`TikTok ${SITE.handle}`}>
            <TikTok width={19} />
          </a>
          <a className="foot-ic !w-auto px-4 gap-2 text-[14px] font-semibold" href={telLink}>
            <Phone width={17} /> {SITE.phone}
          </a>
        </div>
      </div>

      <div className="wrap py-4 border-t border-white/15 flex flex-wrap items-center gap-x-6 gap-y-3 justify-between text-[13px] text-white/65">
        <div className="flex items-center gap-4" aria-label="Markat">
          {MAKES.map((m) => (
            <Link key={m.slug} href={`/katalogu/?makina=${m.slug}`} className="text-white/75 hover:text-white transition-colors">
              <CarLogo make={m.slug} size={22} />
            </Link>
          ))}
        </div>
        <a className="flex items-center gap-1.5 hover:text-white" href={mapsLink} target="_blank" rel="noopener">
          <Pin width={15} /> {SITE.landmark}, {SITE.city}
        </a>
        <span>
          © {new Date().getFullYear()} {SITE.name} · Harta © OpenStreetMap · <ConsentLink className="hover:text-white underline-offset-2 hover:underline" />
        </span>
      </div>
      <div className="wrap pb-5 text-[14px] text-white"><DevartLine heart="#ffffff" dot="#bcd4ff" /></div>
    </footer>
  );
}
