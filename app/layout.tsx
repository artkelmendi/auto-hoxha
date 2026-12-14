import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import OrderSheet from "@/components/OrderSheet";
import CarPicker from "@/components/CarPicker";
import Motion from "@/components/Motion";
import PageCurtain from "@/components/PageCurtain";
import Consent from "@/components/Consent";
import { SITE } from "@/lib/data";
import { asset } from "@/lib/asset";
import "./globals.css";

// one family everywhere, as on igjirafa.com: Inter (text 400, headings 600–700)
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] }); // ë and ç are in the basic Latin set

const DESCRIPTION =
  "Aksesorë makinash dhe punishte montimi në Elbasan, pranë stacionit të trenit: dritë ambienti, body kit, difuzorë, fenerë, veshje karbon. Porosi në WhatsApp, transport në gjithë Shqipërinë.";

export const metadata: Metadata = {
  // Share images need absolute URLs; point this at the shop's own domain once it has one.
  metadataBase: new URL("https://artkelmendi.github.io"),
  title: { default: "Auto Aksesorë Hoxha · Elbasan", template: "%s · Auto Hoxha" },
  description: DESCRIPTION,
  openGraph: {
    title: "Auto Aksesorë Hoxha · Elbasan",
    description: DESCRIPTION,
    images: [{ url: asset("/og.jpg"), width: 1200, height: 630, alt: "Auto Aksesorë Hoxha, Elbasan" }],
    locale: "sq_AL",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#ac2432" };

// Before first paint: flag JS + weak devices, and start the home intro (plain CSS keyframes).
// If the app never boots, scroll reveals are dropped after 4 s; the intro flag goes after 7 s.
const BOOT = `(function(){var d=document.documentElement,n=navigator,s=location.search;d.classList.add('js');
if(s.indexOf('ph')>=0&&/[?&]ph\\b/.test(s))d.classList.add('show-ph');
if((n.hardwareConcurrency||8)<=4||(n.deviceMemory||8)<=2||(n.connection&&n.connection.saveData))d.classList.add('lowfx');
var r=window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(r)d.classList.add('no-motion');
if(!r&&s.indexOf('nointro')<0&&(location.pathname.replace(/\\/+$/,'')===(${JSON.stringify(process.env.NEXT_PUBLIC_BASE_PATH ?? "")})))d.classList.add('intro');
setTimeout(function(){if(!window.__ahOk)d.classList.remove('js');},4000);setTimeout(function(){d.classList.remove('intro');},7000);})();`;

const LD = {
  "@context": "https://schema.org",
  "@type": "AutoPartsStore",
  name: SITE.name,
  telephone: SITE.phoneIntl,
  image: asset("/img/w205-front.webp"),
  address: { "@type": "PostalAddress", addressLocality: SITE.city, addressCountry: "AL" },
  geo: { "@type": "GeoCoordinates", latitude: SITE.geo.lat, longitude: SITE.geo.lng },
  sameAs: [SITE.instagram, SITE.tiktok],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="sq" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(LD) }} />
      </head>
      <body className="min-h-svh flex flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <OrderSheet />
        <CarPicker />
        <Motion />
        <PageCurtain />
        <Consent />
      </body>
    </html>
  );
}
