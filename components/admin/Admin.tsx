"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { BUCKET, db, hasSupabase, photoUrl } from "@/lib/supabase";
import { img } from "@/lib/asset";
import { forgetLive } from "@/lib/live";
import { lek, type Category, type Fitting, type Make, type Product, type Sub } from "@/lib/data";

/*
  The owner's panel at /admin/: log in with email + password, then add, change and delete
  products, categories (with sub-categories) and car makes (with models).
  Saved changes go to Supabase; the site rebuilds itself within about 15 minutes.
*/

type Row<T> = { slug: string; data: T; sort: number };
type Tab = "products" | "categories" | "makes";

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/ë/g, "e")
    .replace(/ç/g, "c")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

const FITTING: { v: Fitting; label: string }[] = [
  { v: "ask", label: "Montimi: pyet për çmimin" },
  { v: "included", label: "Me montim të përfshirë" },
  { v: "extra", label: "Montimi paguhet veç" },
];

/* ---------- photos: shrink in the browser to webp (1080, 480, 128 px) and upload ---------- */
async function toWebp(bmp: ImageBitmap, w: number, h: number, square = false) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  if (square) {
    const s = Math.min(bmp.width, bmp.height);
    g.drawImage(bmp, (bmp.width - s) / 2, (bmp.height - s) / 2, s, s, 0, 0, w, h);
  } else g.drawImage(bmp, 0, 0, w, h);
  return new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("webp"))), "image/webp", 0.84));
}

async function uploadPhoto(file: File) {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const r = bmp.height / bmp.width;
  const fit = (max: number) => {
    const w = Math.min(max, bmp.width);
    return [w, Math.round(w * r)] as const;
  };
  const code = String(Math.max(100, Math.min(9999, Math.round(r * 1000))));
  const path = `p/${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}-r${code}`;
  const files: [string, Blob][] = [
    ["", await toWebp(bmp, ...fit(1080))],
    ["-sm", await toWebp(bmp, ...fit(480))],
    ["-xs", await toWebp(bmp, 128, 128, true)],
  ];
  for (const [suffix, blob] of files) {
    const { error } = await db().storage.from(BUCKET).upload(`${path}${suffix}.webp`, blob, { contentType: "image/webp", upsert: false });
    if (error) throw error;
  }
  return photoUrl(path);
}

async function removePhoto(name: string) {
  const i = name.indexOf(`/${BUCKET}/`);
  if (!name.startsWith("http") || i < 0) return; // his original photos ship with the site
  const path = name.slice(i + BUCKET.length + 2);
  await db().storage.from(BUCKET).remove(["", "-sm", "-xs"].map((s) => `${path}${s}.webp`));
}

/* ---------- small UI pieces ---------- */
const input = "w-full h-11 px-3 rounded-[10px] border border-line bg-white text-[15px] outline-none focus:border-ink";
const Field = ({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) => (
  <label className="block">
    <span className="block text-[13px] font-semibold text-ink-2 mb-1.5">{label}</span>
    {children}
    {hint && <span className="block text-[12px] text-ink-3 mt-1">{hint}</span>}
  </label>
);
const Check = ({ on, set, label }: { on: boolean; set: (v: boolean) => void; label: string }) => (
  <label className="flex items-center gap-2.5 text-[14.5px] cursor-pointer select-none">
    <input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} className="w-[18px] h-[18px] accent-[#ac2432]" />
    {label}
  </label>
);

function Photos({ list, set, max = 10, busy, setBusy }: { list: string[]; set: (l: string[]) => void; max?: number; busy: boolean; setBusy: (b: boolean) => void }) {
  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    try {
      const out = [...list];
      for (const f of Array.from(files).slice(0, max - list.length)) out.push(await uploadPhoto(f));
      set(out);
    } catch (e) {
      alert("Fotoja nuk u ngarkua: " + (e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const move = (i: number, d: number) => {
    const l = [...list];
    [l[i], l[i + d]] = [l[i + d], l[i]];
    set(l);
  };
  return (
    <div className="flex flex-wrap gap-2.5">
      {list.map((n, i) => (
        <div key={n} className="relative w-[92px] h-[92px] rounded-[10px] overflow-hidden border border-line bg-bone">
          <img src={img(n, "-xs")} alt="" className="w-full h-full object-cover" />
          {i === 0 && <span className="absolute left-1 top-1 text-[10px] font-semibold bg-ink text-white px-1.5 rounded">Kryesore</span>}
          <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/55 text-white text-[13px]">
            <button type="button" className="px-2 py-0.5 disabled:opacity-30" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Majtas">
              ←
            </button>
            <button type="button" className="px-2 py-0.5" onClick={() => set(list.filter((x) => x !== n))} aria-label="Hiq foton">
              ✕
            </button>
            <button type="button" className="px-2 py-0.5 disabled:opacity-30" disabled={i === list.length - 1} onClick={() => move(i, 1)} aria-label="Djathtas">
              →
            </button>
          </div>
        </div>
      ))}
      {list.length < max && (
        <label className={`w-[92px] h-[92px] rounded-[10px] border-2 border-dashed border-line grid place-items-center text-center text-[12.5px] text-ink-2 cursor-pointer hover:border-ink ${busy ? "opacity-50 pointer-events-none" : ""}`}>
          {busy ? "Duke ngarkuar…" : "+ Shto foto"}
          <input type="file" accept="image/*" multiple={max > 1} className="hidden" onChange={(e) => add(e.target.files)} />
        </label>
      )}
    </div>
  );
}

/* ---------- product editor ---------- */
function ProductForm({ start, isNew, cats, makes, taken, onSave, onClose }: { start: Product; isNew: boolean; cats: Category[]; makes: Make[]; taken: Set<string>; onSave: (p: Product) => Promise<void>; onClose: () => void }) {
  const [p, setP] = useState<Product>(start);
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const up = (x: Partial<Product>) => setP((o) => ({ ...o, ...x }));
  const cat = cats.find((c) => c.slug === p.category);
  const keys = p.fits === "universal" ? [] : p.fits;
  const toggleFit = (k: string) => up({ fits: keys.includes(k) ? keys.filter((x) => x !== k) : [...keys, k] });
  const slug = isNew ? slugify(p.name) : p.slug;
  const clash = isNew && taken.has(slug);

  const save = async () => {
    if (!p.name.trim()) return alert("Shkruaj emrin e produktit.");
    if (!slug || clash) return alert("Ky emër ekziston tashmë. Ndryshoje pak emrin.");
    if (p.fits !== "universal" && !p.fits.length) return alert("Zgjidh të paktën një model makine, ose shëno 'Universale'.");
    setSaving(true);
    try {
      const out: Product = { ...p, slug, name: p.name.trim(), summary: p.summary.trim(), details: p.details.map((d) => d.trim()).filter(Boolean) };
      if (!out.sub) delete out.sub;
      // a price saved here is his real price
      delete out.priceDummy;
      out.placeholders = (out.placeholders ?? []).filter((x) => x !== "price");
      await onSave(out);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div data-lenis-prevent className="fixed inset-0 z-[120] bg-black/40 flex justify-end" onClick={onClose}>
      <div className="w-full max-w-[640px] h-full bg-white overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 z-10 bg-white border-b border-line px-5 h-16 flex items-center justify-between">
          <b className="text-[17px]">{isNew ? "Produkt i ri" : "Ndrysho produktin"}</b>
          <button className="text-[26px] leading-none px-2" onClick={onClose} aria-label="Mbyll">
            ×
          </button>
        </div>
        <div className="p-5 grid gap-5">
          <Field label="Emri" hint={isNew ? `Adresa: /katalogu/${slug || "…"}/` + (clash ? " (ekziston tashmë)" : "") : undefined}>
            <input className={input} value={p.name} onChange={(e) => up({ name: e.target.value })} placeholder="p.sh. Difuzor R32 për Golf 5" />
          </Field>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Kategoria">
              <select className={input} value={p.category} onChange={(e) => up({ category: e.target.value, sub: undefined })}>
                {cats.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Nënkategoria">
              <select className={input} value={p.sub ?? ""} onChange={(e) => up({ sub: e.target.value || undefined })} disabled={!cat?.subs.length}>
                <option value="">{cat?.subs.length ? "— asnjë —" : "Kjo kategori s’ka nënkategori"}</option>
                {cat?.subs.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.name}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Çmimi (Lekë)" hint="Bosh = 'Çmimi në WhatsApp'">
              <input
                className={input}
                inputMode="numeric"
                value={p.price?.lek ?? ""}
                onChange={(e) => {
                  const n = parseInt(e.target.value.replace(/\D/g, ""), 10);
                  up({ price: Number.isFinite(n) ? { lek: n, fitting: p.price?.fitting ?? "ask", ...(p.price?.from ? { from: true } : {}) } : null });
                }}
                placeholder="p.sh. 14000"
              />
            </Field>
            <Field label="Montimi">
              <select className={input} value={p.price?.fitting ?? "ask"} disabled={!p.price} onChange={(e) => p.price && up({ price: { ...p.price, fitting: e.target.value as Fitting } })}>
                {FITTING.map((f) => (
                  <option key={f.v} value={f.v}>
                    {f.label}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <div className="grid gap-2.5">
            <Check on={!!p.price?.from} set={(v) => p.price && up({ price: { ...p.price, ...(v ? { from: true } : { from: undefined }) } })} label="Çmimi është 'nga …' (varet nga makina)" />
            <Check on={!!p.fast} set={(v) => up({ fast: v || undefined })} label="Dërgesa 24–48h (e kemi gati)" />
            <Check on={p.featured} set={(v) => up({ featured: v })} label="Shfaqe te 'Më të kërkuarat' në faqen kryesore" />
          </div>

          <Field label="Për cilat makina">
            <div className="grid gap-3">
              <div className="flex gap-2">
                {[
                  ["universal", "Universale (çdo makinë)"],
                  ["cars", "Makina të caktuara"],
                ].map(([v, l]) => (
                  <button
                    type="button"
                    key={v}
                    className={`h-10 px-4 rounded-full border text-[14px] font-semibold ${(p.fits === "universal") === (v === "universal") ? "bg-ink text-white border-ink" : "border-line"}`}
                    onClick={() => up({ fits: v === "universal" ? "universal" : keys })}
                  >
                    {l}
                  </button>
                ))}
              </div>
              {p.fits !== "universal" &&
                makes.map((m) => (
                  <div key={m.slug}>
                    <div className="text-[13px] font-semibold mb-1.5">{m.name}</div>
                    <div className="flex flex-wrap gap-1.5">
                      {m.models.map((md) => {
                        const k = `${m.slug}/${md.slug}`;
                        const on = keys.includes(k);
                        return (
                          <button type="button" key={k} onClick={() => toggleFit(k)} className={`h-9 px-3 rounded-full border text-[13.5px] ${on ? "bg-crimson text-white border-crimson" : "border-line hover:border-ink"}`}>
                            {md.name}
                          </button>
                        );
                      })}
                      {!m.models.length && <span className="text-[13px] text-ink-3">Shto modele te “Markat & modelet”.</span>}
                    </div>
                  </div>
                ))}
            </div>
          </Field>

          <Field label="Fotot" hint="E para është kryesorja. Fotot zvogëlohen vetë para ngarkimit.">
            <Photos list={p.images} set={(images) => up({ images })} busy={busy} setBusy={setBusy} />
          </Field>
          <Field label="Përshkrimi i shkurtër">
            <textarea className={`${input} h-auto py-2.5 min-h-[80px]`} value={p.summary} onChange={(e) => up({ summary: e.target.value })} />
          </Field>
          <Field label="Detaje" hint="Një rresht = një pikë në faqe">
            <textarea className={`${input} h-auto py-2.5 min-h-[110px]`} value={p.details.join("\n")} onChange={(e) => up({ details: e.target.value.split("\n") })} />
          </Field>
        </div>
        <div className="sticky bottom-0 bg-white border-t border-line p-4 flex gap-3">
          <button className="btn btn-line flex-1" onClick={onClose}>
            Anulo
          </button>
          <button className="btn btn-red flex-[2]" onClick={save} disabled={saving || busy}>
            {saving ? "Duke ruajtur…" : "Ruaj"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- category card ---------- */
function CategoryCard({ start, used, isNew, taken, onSave, onDelete }: { start: Category; used: Map<string, number>; isNew: boolean; taken: Set<string>; onSave: (c: Category) => Promise<void>; onDelete: () => void }) {
  const [c, setC] = useState(start);
  const [busy, setBusy] = useState(false);
  const [newSub, setNewSub] = useState("");
  const dirty = JSON.stringify(c) !== JSON.stringify(start);
  const slug = isNew ? slugify(c.name) : c.slug;
  const n = used.get(c.slug) ?? 0;
  const addSub = () => {
    const name = newSub.trim();
    const s = slugify(name);
    if (!s) return;
    if (taken.has(s) || c.subs.some((x) => x.slug === s) || s === slug) return alert("Ky emër përdoret tashmë.");
    setC({ ...c, subs: [...c.subs, { slug: s, name, image: c.image }] });
    setNewSub("");
  };
  const setSub = (i: number, x: Partial<Sub>) => setC({ ...c, subs: c.subs.map((s, j) => (j === i ? { ...s, ...x } : s)) });
  return (
    <div className="bg-white border border-line rounded-[14px] p-4 sm:p-5 grid gap-4">
      <div className="grid sm:grid-cols-[92px_1fr] gap-4 items-start">
        <Photos list={c.image ? [c.image] : []} set={(l) => setC({ ...c, image: l[0] ?? "" })} max={1} busy={busy} setBusy={setBusy} />
        <div className="grid gap-3">
          <Field label="Emri i kategorisë" hint={isNew ? `Adresa: /katalogu/${slug || "…"}/` : `${n} produkte`}>
            <input className={input} value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} />
          </Field>
          <Field label="Përshkrim i shkurtër">
            <input className={input} value={c.short} onChange={(e) => setC({ ...c, short: e.target.value })} />
          </Field>
        </div>
      </div>
      <div>
        <div className="text-[13px] font-semibold text-ink-2 mb-2">Nënkategoritë</div>
        <div className="grid gap-2">
          {c.subs.map((s, i) => (
            <div key={s.slug} className="flex items-center gap-2">
              <img src={img(s.image, "-xs")} alt="" className="w-10 h-10 rounded-lg object-cover bg-bone flex-none" />
              <input className={`${input} h-10`} value={s.name} onChange={(e) => setSub(i, { name: e.target.value })} />
              <label className="text-[12.5px] text-ink-2 whitespace-nowrap cursor-pointer underline">
                Foto
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    setBusy(true);
                    try {
                      setSub(i, { image: await uploadPhoto(f) });
                    } catch (er) {
                      alert("Fotoja nuk u ngarkua: " + (er as Error).message);
                    } finally {
                      setBusy(false);
                    }
                  }}
                />
              </label>
              <button
                type="button"
                className="text-[20px] px-2 text-ink-3 hover:text-crimson"
                aria-label="Fshi nënkategorinë"
                onClick={() => {
                  const k = used.get(s.slug) ?? 0;
                  if (k) return alert(`${k} produkte janë te "${s.name}". Zhvendosi më parë.`);
                  setC({ ...c, subs: c.subs.filter((x) => x.slug !== s.slug) });
                }}
              >
                ×
              </button>
            </div>
          ))}
          <div className="flex gap-2">
            <input className={`${input} h-10`} value={newSub} onChange={(e) => setNewSub(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addSub()} placeholder="Nënkategori e re…" />
            <button type="button" className="btn btn-line btn-sm" onClick={addSub}>
              Shto
            </button>
          </div>
        </div>
      </div>
      <div className="flex gap-2 justify-end">
        {!isNew && (
          <button className="btn btn-line btn-sm mr-auto" onClick={onDelete}>
            Fshi kategorinë
          </button>
        )}
        {dirty && (
          <button className="btn btn-line btn-sm" onClick={() => setC(start)}>
            Anulo
          </button>
        )}
        <button
          className="btn btn-red btn-sm"
          disabled={(!dirty && !isNew) || busy}
          onClick={() => {
            if (!c.name.trim() || !slug) return alert("Shkruaj emrin e kategorisë.");
            if (isNew && taken.has(slug)) return alert("Ky emër përdoret tashmë.");
            if (!c.image) return alert("Shto një foto për kategorinë.");
            onSave({ ...c, slug, name: c.name.trim() });
          }}
        >
          Ruaj
        </button>
      </div>
    </div>
  );
}

/* ---------- make card ---------- */
function MakeCard({ start, isNew, used, taken, onSave, onDelete }: { start: Make; isNew: boolean; used: (k: string) => number; taken: Set<string>; onSave: (m: Make) => Promise<void>; onDelete: () => void }) {
  const [m, setM] = useState(start);
  const [model, setModel] = useState("");
  const dirty = JSON.stringify(m) !== JSON.stringify(start);
  const slug = isNew ? slugify(m.name) : m.slug;
  const add = () => {
    const name = model.trim();
    const s = slugify(name);
    if (!s) return;
    if (m.models.some((x) => x.slug === s)) return alert("Ky model ekziston.");
    setM({ ...m, models: [...m.models, { slug: s, name }] });
    setModel("");
  };
  return (
    <div className="bg-white border border-line rounded-[14px] p-4 sm:p-5 grid gap-4">
      <Field label="Marka">
        <input className={input} value={m.name} onChange={(e) => setM({ ...m, name: e.target.value })} placeholder="p.sh. Škoda" />
      </Field>
      <div>
        <div className="text-[13px] font-semibold text-ink-2 mb-2">Modelet</div>
        <div className="flex flex-wrap gap-1.5 mb-2.5">
          {m.models.map((md) => (
            <span key={md.slug} className="h-9 pl-3 pr-1 rounded-full border border-line inline-flex items-center gap-1 text-[14px]">
              {md.name}
              <button
                type="button"
                className="w-7 h-7 rounded-full hover:bg-bone text-ink-3"
                aria-label={`Hiq ${md.name}`}
                onClick={() => {
                  const k = used(`${m.slug}/${md.slug}`);
                  if (k && !confirm(`${k} produkte janë për ${md.name}. Ta heq gjithsesi?`)) return;
                  setM({ ...m, models: m.models.filter((x) => x.slug !== md.slug) });
                }}
              >
                ×
              </button>
            </span>
          ))}
          {!m.models.length && <span className="text-[13px] text-ink-3">Asnjë model ende.</span>}
        </div>
        <div className="flex gap-2">
          <input className={`${input} h-10`} value={model} onChange={(e) => setModel(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} placeholder="Model i ri, p.sh. Golf 8" />
          <button type="button" className="btn btn-line btn-sm" onClick={add}>
            Shto
          </button>
        </div>
      </div>
      <div className="flex gap-2 justify-end">
        {!isNew && (
          <button className="btn btn-line btn-sm mr-auto" onClick={onDelete}>
            Fshi markën
          </button>
        )}
        {dirty && (
          <button className="btn btn-line btn-sm" onClick={() => setM(start)}>
            Anulo
          </button>
        )}
        <button
          className="btn btn-red btn-sm"
          disabled={!dirty && !isNew}
          onClick={() => {
            if (!m.name.trim() || !slug) return alert("Shkruaj emrin e markës.");
            if (isNew && taken.has(slug)) return alert("Kjo markë ekziston.");
            onSave({ ...m, slug, name: m.name.trim() });
          }}
        >
          Ruaj
        </button>
      </div>
    </div>
  );
}

/* ---------- the panel ---------- */
export default function Admin() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [tab, setTab] = useState<Tab>("products");
  const [products, setProducts] = useState<Row<Product>[]>([]);
  const [cats, setCats] = useState<Row<Category>[]>([]);
  const [makes, setMakes] = useState<Row<Make>[]>([]);
  // after any save, the shop pages in this browser fetch the fresh catalogue instead of their 60 s copy
  useEffect(() => forgetLive(), [products, cats, makes]);
  const [edit, setEdit] = useState<{ p: Product; isNew: boolean } | null>(null);
  const [q, setQ] = useState("");
  const [toast, setToast] = useState("");
  const [addingCat, setAddingCat] = useState(false);
  const [addingMake, setAddingMake] = useState(false);

  const say = (t: string) => {
    setToast(t);
    setTimeout(() => setToast(""), 3500);
  };

  useEffect(() => {
    if (!hasSupabase) return;
    db()
      .auth.getSession()
      .then(({ data }) => setSession(data.session));
    const { data } = db().auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const load = useCallback(async () => {
    const get = async <T,>(t: string) => {
      const { data, error } = await db().from(t).select("slug,data,sort").order("sort").order("slug");
      if (error) throw error;
      return data as Row<T>[];
    };
    const [p, c, m] = await Promise.all([get<Product>("products"), get<Category>("categories"), get<Make>("makes")]);
    setProducts(p);
    setCats(c);
    setMakes(m);
  }, []);

  useEffect(() => {
    if (!session) return;
    let live = true;
    (async () => {
      const { data } = await db().from("admins").select("email");
      if (!live) return;
      const ok = !!data?.length;
      setAllowed(ok);
      if (ok) await load().catch((e) => say("Gabim gjatë leximit: " + e.message));
    })();
    return () => {
      live = false;
    };
  }, [session, load]);

  const used = useMemo(() => {
    const m = new Map<string, number>();
    for (const { data: p } of products) {
      m.set(p.category, (m.get(p.category) ?? 0) + 1);
      if (p.sub) m.set(p.sub, (m.get(p.sub) ?? 0) + 1);
    }
    return m;
  }, [products]);
  const usedCar = (k: string) => products.filter(({ data: p }) => p.fits !== "universal" && p.fits.some((x) => x === k || x.startsWith(k + "/"))).length;
  const sectionSlugs = useMemo(() => new Set(cats.flatMap(({ data: c }) => [c.slug, ...c.subs.map((s) => s.slug)])), [cats]);
  const productSlugs = useMemo(() => new Set(products.map((p) => p.slug)), [products]);

  const upsert = async (table: string, slug: string, data: unknown, sort: number) => {
    const { error } = await db().from(table).upsert({ slug, data, sort });
    if (error) {
      say("Nuk u ruajt: " + error.message);
      throw error;
    }
    await load();
    say("U ruajt. Del në faqe brenda ~15 minutave.");
  };
  const remove = async (table: string, slug: string) => {
    const { error } = await db().from(table).delete().eq("slug", slug);
    if (error) return say("Nuk u fshi: " + error.message);
    await load();
    say("U fshi.");
  };

  if (!hasSupabase)
    return (
      <Shell>
        <p className="text-ink-2">Paneli nuk është lidhur ende me bazën e të dhënave.</p>
      </Shell>
    );
  if (session === undefined) return <Shell>Duke u ngarkuar…</Shell>;
  if (!session) return <Login />;
  if (allowed === false)
    return (
      <Shell>
        <p className="mb-4">Kjo llogari ({session.user.email}) nuk ka leje të ndryshojë dyqanin.</p>
        <button className="btn btn-line btn-sm" onClick={() => db().auth.signOut()}>
          Dil
        </button>
      </Shell>
    );

  const catList = cats.map((r) => r.data);
  const makeList = makes.map((r) => r.data);
  const nextSort = (rows: Row<unknown>[]) => (rows.reduce((a, r) => Math.max(a, r.sort), 0) || 0) + 10;
  const shown = products.filter(({ data: p }) => !q || p.name.toLowerCase().includes(q.toLowerCase()));
  const blankProduct = (): Product => ({
    slug: "",
    name: "",
    category: catList[0]?.slug ?? "",
    fits: "universal",
    price: null,
    summary: "",
    details: [],
    images: [],
    featured: false,
    source: [],
    placeholders: [],
  });

  return (
    <div data-lenis-prevent className="fixed inset-0 z-[110] bg-bone overflow-y-auto">
      <header className="sticky top-0 z-20 bg-white border-b border-line">
        <div className="max-w-[1100px] mx-auto px-4 h-16 flex items-center gap-3">
          <b className="text-[16px] mr-auto">Paneli · Auto Hoxha</b>
          <a href="../" className="text-[14px] font-semibold text-ink-2 hover:text-ink hidden sm:inline">
            Shiko faqen
          </a>
          <button className="btn btn-line btn-sm" onClick={() => db().auth.signOut()}>
            Dil
          </button>
        </div>
        <Publish />
        <nav className="max-w-[1100px] mx-auto px-4 flex gap-1 overflow-x-auto">
          {(
            [
              ["products", `Produktet (${products.length})`],
              ["categories", `Kategoritë (${cats.length})`],
              ["makes", `Markat & modelet (${makes.length})`],
            ] as [Tab, string][]
          ).map(([t, l]) => (
            <button key={t} onClick={() => setTab(t)} className={`h-11 px-3.5 text-[14.5px] font-semibold border-b-2 whitespace-nowrap ${tab === t ? "border-crimson text-ink" : "border-transparent text-ink-3"}`}>
              {l}
            </button>
          ))}
        </nav>
      </header>

      <main className="max-w-[1100px] mx-auto px-4 py-6">

        {tab === "products" && (
          <>
            <div className="flex gap-2 mb-4">
              <input className={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Kërko produkt…" />
              <button className="btn btn-red btn-sm whitespace-nowrap" onClick={() => setEdit({ p: blankProduct(), isNew: true })}>
                + Produkt i ri
              </button>
            </div>
            <ul className="bg-white border border-line rounded-[14px] divide-y divide-line">
              {shown.map(({ data: p }) => (
                <li key={p.slug} className="flex items-center gap-3 p-3">
                  <img src={p.images[0] ? img(p.images[0], "-xs") : undefined} alt="" className="w-14 h-14 rounded-lg object-cover bg-bone flex-none" />
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-[15px] truncate">{p.name}</div>
                    <div className="text-[13px] text-ink-3 truncate">
                      {catList.find((c) => c.slug === p.category)?.name ?? p.category} · {p.price ? lek(p.price.lek) : "pa çmim"}
                      {p.priceDummy ? " (shembull)" : ""}
                    </div>
                  </div>
                  <button className="btn btn-line btn-sm" onClick={() => setEdit({ p: structuredClone(p), isNew: false })}>
                    Ndrysho
                  </button>
                  <button
                    className="w-10 h-10 rounded-full text-ink-3 hover:text-crimson hover:bg-bone text-[20px]"
                    aria-label={`Fshi ${p.name}`}
                    onClick={async () => {
                      if (!confirm(`Ta fshij "${p.name}"? Kjo nuk kthehet mbrapsht.`)) return;
                      await remove("products", p.slug);
                      for (const n of p.images) await removePhoto(n).catch(() => {});
                    }}
                  >
                    ×
                  </button>
                </li>
              ))}
              {!shown.length && <li className="p-6 text-ink-3">Asnjë produkt.</li>}
            </ul>
          </>
        )}

        {tab === "categories" && (
          <div className="grid gap-4">
            {cats.map(({ data: c, sort }) => (
              <CategoryCard
                key={c.slug + JSON.stringify(c)}
                start={c}
                used={used}
                isNew={false}
                taken={new Set([...sectionSlugs, ...productSlugs])}
                onSave={(x) => upsert("categories", x.slug, x, sort)}
                onDelete={() => {
                  const n = used.get(c.slug) ?? 0;
                  if (n) return alert(`${n} produkte janë në këtë kategori. Zhvendosi ose fshiji më parë.`);
                  if (confirm(`Ta fshij kategorinë "${c.name}"?`)) remove("categories", c.slug);
                }}
              />
            ))}
            {addingCat ? (
              <CategoryCard
                start={{ slug: "", name: "", short: "", image: "", subs: [] }}
                used={used}
                isNew
                taken={new Set([...sectionSlugs, ...productSlugs])}
                onSave={async (x) => {
                  await upsert("categories", x.slug, x, nextSort(cats));
                  setAddingCat(false);
                }}
                onDelete={() => {}}
              />
            ) : (
              <button className="btn btn-red justify-self-start" onClick={() => setAddingCat(true)}>
                + Kategori e re
              </button>
            )}
          </div>
        )}

        {tab === "makes" && (
          <div className="grid gap-4">
            {makes.map(({ data: m, sort }) => (
              <MakeCard
                key={m.slug + JSON.stringify(m)}
                start={m}
                isNew={false}
                used={usedCar}
                taken={new Set(makes.map((x) => x.slug))}
                onSave={(x) => upsert("makes", x.slug, x, sort)}
                onDelete={() => {
                  const n = usedCar(m.slug);
                  if (n) return alert(`${n} produkte janë për ${m.name}. Ndryshoji më parë.`);
                  if (confirm(`Ta fshij markën "${m.name}"?`)) remove("makes", m.slug);
                }}
              />
            ))}
            {addingMake ? (
              <MakeCard
                start={{ slug: "", name: "", models: [] }}
                isNew
                used={usedCar}
                taken={new Set(makes.map((x) => x.slug))}
                onSave={async (x) => {
                  await upsert("makes", x.slug, x, nextSort(makes));
                  setAddingMake(false);
                }}
                onDelete={() => {}}
              />
            ) : (
              <button className="btn btn-red justify-self-start" onClick={() => setAddingMake(true)}>
                + Markë e re
              </button>
            )}
          </div>
        )}
      </main>

      {edit && (
        <ProductForm
          start={edit.p}
          isNew={edit.isNew}
          cats={catList}
          makes={makeList}
          taken={new Set([...productSlugs, ...sectionSlugs])}
          onClose={() => setEdit(null)}
          onSave={async (p) => {
            const row = products.find((r) => r.slug === p.slug);
            await upsert("products", p.slug, p, row?.sort ?? nextSort(products));
            setEdit(null);
          }}
        />
      )}
      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[130] bg-ink text-white text-[14px] px-4 py-3 rounded-[12px] shadow-lg" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}

/*
  Saved changes show in the shop at once (pages fetch the live catalogue, lib/live.ts). The built
  pages themselves (what Google reads, and the first paint before the live data arrives) refresh on
  a rebuild: the 15-minute check in the GitHub workflow, or this "Publiko në faqe" button. Compares site_meta.changed_at with the live
  content-version.txt (written by each build); the button calls publish_site() in Supabase,
  which starts the GitHub build. Checks again every 15 s while the panel is open.
*/
type PubState = "checking" | "same" | "behind" | "publishing" | "done" | "error";

function Publish() {
  const [state, setState] = useState<PubState>("checking");
  const [msg, setMsg] = useState("");

  const check = useCallback(async () => {
    const [{ data }, live] = await Promise.all([
      db().from("site_meta").select("changed_at").eq("id", 1).single(),
      fetch(`../content-version.txt?t=${Date.now()}`, { cache: "no-store" })
        .then((r) => (r.ok ? r.text() : ""))
        .catch(() => ""),
    ]);
    const a = data?.changed_at ? Date.parse(data.changed_at) : NaN;
    const b = Date.parse(live.trim());
    const same = !Number.isNaN(a) && a === b;
    setState((s) => (same ? (s === "publishing" ? "done" : s === "done" ? "done" : "same") : s === "publishing" ? "publishing" : "behind"));
  }, []);

  useEffect(() => {
    // first check is deferred a tick so it doesn't set state during the effect itself
    const first = setTimeout(check, 0);
    const t = setInterval(check, 15000);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, [check]);

  const publish = async () => {
    setState("publishing");
    setMsg("");
    const { error } = await db().rpc("publish_site");
    if (error) {
      setState("error");
      setMsg(error.message);
    }
  };

  const box = "max-w-[1100px] mx-auto px-4 pb-2 flex flex-wrap items-center gap-x-3 gap-y-2 text-[13.5px]";
  if (state === "checking") return <div className={`${box} text-ink-3`}>Po kontrolloj faqen…</div>;
  if (state === "same" || state === "done")
    return (
      <div className={`${box} text-[#13795b] font-semibold`}>
        ✓ {state === "done" ? "U publikua. Edhe faqet për Google janë rifreskuar." : "Faqja është e përditësuar."}
      </div>
    );
  if (state === "publishing")
    return (
      <div className={`${box} text-ink-2`}>
        <span className="inline-block w-3.5 h-3.5 rounded-full border-2 border-crimson border-t-transparent animate-spin" />
        Po publikohet… zakonisht 2–3 minuta. Mund të vazhdosh punën.
      </div>
    );
  return (
    <div className={box}>
      <span className="text-ink-2">
        {state === "error" ? `Nuk u publikua (${msg}).` : "Ndryshimet duken në faqe menjëherë. Faqet për Google rifreskohen vetë, ose tani:"}
      </span>
      <button className="btn btn-red btn-sm" onClick={publish}>
        Rifresko faqet
      </button>
    </div>
  );
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <div data-lenis-prevent className="fixed inset-0 z-[110] bg-bone grid place-items-center p-4">
      <div className="w-full max-w-[400px] bg-white border border-line rounded-[16px] p-6">{children}</div>
    </div>
  );
}

function Login() {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <Shell>
      <form
        className="grid gap-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setErr("");
          const { error } = await db().auth.signInWithPassword({ email: email.trim(), password: pass });
          setBusy(false);
          if (error) setErr("Email-i ose fjalëkalimi nuk është i saktë.");
        }}
      >
        <div>
          <b className="text-[20px]">Hyr në panel</b>
          <p className="text-[14px] text-ink-2 mt-1">Auto Aksesorë Hoxha</p>
        </div>
        <Field label="Email">
          <input className={input} type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </Field>
        <Field label="Fjalëkalimi">
          <input className={input} type="password" autoComplete="current-password" value={pass} onChange={(e) => setPass(e.target.value)} required />
        </Field>
        {err && <p className="text-[14px] text-crimson">{err}</p>}
        <button className="btn btn-red" disabled={busy}>
          {busy ? "Duke hyrë…" : "Hyr"}
        </button>
      </form>
    </Shell>
  );
}
