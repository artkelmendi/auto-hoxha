# Auto Hoxha: what still needs the owner

Nothing below is marked on the page any more (Art's call, 2026-12-14): the values simply show as if final.
Add `?ph` to any URL to see dashed outlines and "?" tags on every unconfirmed value again.

## Business details
| What | Shown now | Status |
|---|---|---|
| WhatsApp on 069 660 0687 | Every order button opens WhatsApp | **Confirm.** He only writes "DM ose nr tel" |
| Opening hours | "Orari: së shpejti" | Unknown |
| Street | "Rruga 25 Nëntori" (from OpenStreetMap) | Confirm. "Pranë stacionit të trenit" is his own wording; the map pin is his own Google Maps link |
| Delivery cost and time | "pyet në WhatsApp" | Unknown. "Transport në gjithë Shqipërinë" is his own |
| Payment methods | "do të shtohen së shpejti" | Unknown |
| Returns | "do të shtohen së shpejti" | Unknown |
| Warranty | Ambient light: permanent; D3S: 1 year (both his) | Other parts unknown |
| Workshop prices | **Sample "nga" prices** (see below) | Made up for the preview; only ambient light (13.000 Lekë) is real |
| Workshop durations | "Kohëzgjatja: pyet" | Unknown |
| Domain | Share links point at artkelmendi.github.io | Set once a domain/repo is chosen |

## Prices (all from his posts; Lekë use his own "130 € = 130 mijë lekë" = 13.000 Lekë)
| Product | Price | Note |
|---|---|---|
| Ambient Light Bi-Color, 220 ngjyra | 13.000 Lekë (130 €) with fitting | Several 2025–26 posts |
| Difuzor R32 për Golf 5 | 14.000 Lekë (140 €) | Fitting price unknown |
| Difuzor R32 + 2 maja Akrapovic karbon 5D | 20.000 Lekë (200 €) | |
| Body kit R32 për Golf 5, i kompletuar | 29.000 Lekë (290 €) | |
| Buzë universale | 2.500 Lekë (25 €) | TikTok post |
| Body kit GTI për Golf 5 | 33.000 Lekë (330 €) | **Old offer price** ("deri më 20 nëntor"); the page no longer says so |
| The other 16 products | **Sample prices**, see the next table | Made up; shown like real prices |

## Sample prices (made up for the preview, NOT from the shop)
They look like real prices on the page, but they are kept out of the WhatsApp message, so the shop never receives a made-up price. Replace each one with his real price (`content/products.json` → `price`, then delete `priceDummy` and the "price" placeholder).

| Product | Sample |
|---|---|
| Parakolp GTI + difuzor R32 | 22.000 Lekë |
| Pragje GTI për Golf 5 | 9.000 Lekë |
| Body kit W212 | 85.000 Lekë |
| Buzë Golf 5/6/7 | 4.500 Lekë |
| Buzë Edition 30 | 5.500 Lekë |
| Difuzor Audi A3 | 8.500 Lekë |
| Spoiler W204 | 4.000 Lekë |
| Fenerë R-Line Golf 6/7 | 28.000 Lekë |
| Llamba LED H7 | 3.000 Lekë |
| Llamba ksenon D3S | 4.500 Lekë |
| Xhama fenerësh BMW X5 | 7.000 Lekë |
| Kapakë Batman Golf / W204 | 3.500 Lekë |
| Kapakë Batman W204/W205 | 4.000 Lekë |
| Batman + sinjal dinamik Golf 6 | 7.500 Lekë |
| Maskë Diamond W204 | 8.000 Lekë |
| Kapakë inoks pasqyre Mercedes | 3.000 Lekë |

| Workshop service | Sample |
|---|---|
| Veshje me karbon dhe piano black | nga 6.000 Lekë |
| Riparim dhe ndërrim fenerësh | nga 3.000 Lekë |
| Errësim fenerësh dhe stopash | nga 4.000 Lekë |
| Montim body kit, difuzorësh dhe buzësh | nga 2.000 Lekë |
| Pasqyra, maska dhe aksesorë | nga 1.500 Lekë |


The real prices above are from his posts, some of them old: he should confirm the list.

## Photos
- Every photo is cropped from his own Instagram (reel covers ~640 px wide, compressed; most had his caption text, cropped out). Clean originals would look sharper.
- Supplier pictures (no longer labelled on the page): Body kit R32 (has a PREMIERAUTO.RS watermark; now shown whole and centred), Body kit W212.
- **Illustrative web photos**, with author and licence shown under the photo on the product and workshop pages (the licences require it) (list in `content/photo-credits.json`, originals in `media/web/`):
  - Buzë universale: "2014 Chevy Corvette Stingray front lip spoiler", Tuner tom, CC BY-SA 3.0, Wikimedia Commons (cropped)
  - Llamba ksenon D3S: "HID Headlight - 2012 Infiniti QX56", HighTechDad (Michael Sheehan), CC BY 2.0, Flickr
  - Errësim fenerësh (workshop): "Original vs Tinted tail light", The Pug Father, CC BY 2.0, Flickr
  Replace them with his own photos before launch.
- Not used on purpose: the BMW F10 → G30 reel (another shop's work, "Celali Tuning").

## Car logos
Audi, BMW and Volkswagen marks come from Simple Icons (simple-icons.org); the Mercedes-Benz star is drawn by hand. They are the car makers' trademarks, used only to say which cars a part fits.

## Data
- `content/*.json`: products, categories, cars, services, projects, site. One file per future database table. `placeholders` on each item lists which fields are unconfirmed.
- Photos: `npm run images` rebuilds `public/img` from `media/ig` (local only, not in git).
- Street map: `node tools/map.mjs` (OpenStreetMap, run once).
