"""Build the site photos from his Instagram originals (media/ig, local only).

Run: npm run images   (python -P tools/images.py)

Each entry: output name -> (source file, crop box or None).
Reel covers come in several sizes; their boxes are written in 640-px-wide coordinates and
scaled to the real width, so one box works for every size. Boxes keep his burned-in caption
text out of the frame. Post photos (1080 x 1440) use real pixel boxes.
Writes public/img/<name>.webp (max 1080 wide), <name>-sm.webp (max 480 wide) for phones
and <name>-xs.webp (128 px square) for small round thumbs.
"""
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
REELS = ROOT / "media/ig/reels"
POSTS = ROOT / "media/ig/posts"
WEB = ROOT / "media/web"  # free-licence stand-ins, credits in content/photo-credits.json
OUT = ROOT / "public/img"

REEL = {
    # ambient light jobs
    "a6-ambient": ("002-DgF559yMvBx", (0, 200, 640, 880)),
    "e-class-ambient": ("003-DgxMq-xshA3", (0, 200, 640, 770)),
    "a5-ambient": ("005-DgvFmDhtcOh", (0, 220, 640, 880)),
    "w212-piano": ("006-DgpdBpFu-75", (0, 240, 640, 900)),
    "a6-2016c-ambient": ("009-DgcPVkiMWLG", (0, 200, 640, 860)),
    "f10-ambient": ("013-DgQUye5MaiI", (0, 220, 640, 880)),
    "a3-ambient": ("016-Df-Aw_JMz8N", (0, 230, 640, 900)),
    "a6-2016b-ambient": ("019-Df1s3AaMS8i", (0, 230, 640, 880)),
    "a6-2016-ambient": ("027-Dfewu7fM4dp", (0, 230, 640, 900)),
    "q5-ambient": ("045-DcvSn_NsZdk", (0, 330, 640, 880)),
    "a4-ambient": ("061-DV_BohKDGMb", (0, 330, 640, 830)),
    "s-class-ambient": ("072-DTugB4LjEMV", (0, 360, 640, 790)),
    "cls-ambient": ("001-DTu1pN2DHqO", (0, 310, 640, 840)),
    "w212-ambient": ("073-DTsWTofDCx3", (0, 220, 640, 920)),
    # cars and fitted parts
    "golf6-rline": ("026-DfhoD1pMfvx", (0, 210, 640, 960)),
    "shop-rline": ("012-DgSp3u1sRW6", (0, 60, 640, 900)),
    "golf5-r32-fitted": ("139-C_uxNThtSk9", (50, 40, 640, 850)),
    "cls-before": ("024-DfnB3vysDti", (0, 250, 640, 1100)),
    "cls-black": ("022-Dfu5UxSsdzM", (0, 210, 640, 1000)),
    "golf6-batman": ("126-DFM50G2I4EW", (0, 60, 640, 690)),
    "w204-grille": ("136-C_2yWw4tuRU", (70, 280, 640, 820)),
    "range-rover-h7": ("161-C4VQynbNq-J", (60, 40, 640, 800)),
    "carbon-9d": ("063-DVogKzVjHw3", (0, 200, 640, 860)),
    "carbon-5d": ("064-DVlli6jjPvp", (0, 270, 640, 880)),
    # parts on the shelf
    "r32-diffuser-part": ("100-DOamPNqjKUW", (0, 40, 640, 820)),
    "r32-diffuser": ("144-C-sT5s-t4tS", (70, 40, 640, 680)),
    "r32-akrapovic": ("129-DCY3nPCNbfM", (70, 170, 640, 680)),
    "gti-kit": ("130-DCRYRHAtnEE", (70, 120, 600, 680)),
    "gti-bumper-r32": ("163-C4Ns96wtUrK", (60, 380, 640, 760)),
    "gti-skirts": ("105-DMfnj04txNi", (0, 40, 640, 800)),
    "a3-diffuser": ("112-DIdddgjoAuh", (0, 60, 640, 800)),
    "edition30-lip": ("131-DCJZ3jrt2Oz", (0, 40, 640, 800)),
    "golf-lip": ("151-C7jTzxPNrn2", (70, 400, 640, 750)),
    "w204-spoiler": ("148-C9KE3ypt9Pu", (70, 320, 640, 800)),
    "batman-benz": ("155-C5ffLOAthmS", (70, 40, 640, 820)),
    "batman-golf": ("176-C2prmo4Ncav", (95, 380, 640, 900)),
    "x5-glass": ("079-DS2E_O1jDxK", (0, 300, 640, 870)),
    "mirror-inox": ("096-DPYjV9-DGEa", (0, 40, 640, 780)),
}

POST = {
    "w205-front": ("w205-04", None),
    "w205-grille": ("w205-05", None),
    "w205-roof": ("w205-01", (0, 330, 1080, 1150)),
    "w205-side": ("w205-02", None),
    "w205-pillar": ("w205-06", None),
    "w205-door": ("w205-07", None),
    "w205-trim": ("w205-08", None),
    "w205-rear": ("w205-10", None),
    "moto-before": ("moto-01", None),
    "moto-before2": ("moto-02", None),
    "moto-after": ("moto-04", None),
    "moto-after2": ("moto-03", None),
    "moto-after3": ("moto-05", None),
    # whole kit (bumpers + both skirts) centred on its white ground, padded to the card shape
    "r32-kit": ("r32-04", (0, 385, 1290, 1240), 1.18),
    "w212-kit": ("w212-01", (0, 540, 1080, 1060)),
}


# illustrative web photos where he has none yet (crop box in source pixels, or None)
WEB_PHOTOS = {
    "web-lip": ("lip-corvette", (200, 500, 1080, 960)),
    "web-xenon": ("hid-qx56", None),
    "web-tail-tinted": ("tail-tinted", None),
}


def save(img: Image.Image, name: str) -> int:
    total = 0
    sizes = [("", 1080), ("-sm", 480)] + ([("-md", 720)] if img.width > 760 else [])  # -md: phones with sharp screens
    for suffix, max_w in sizes:
        im = img
        if im.width > max_w:
            im = im.resize((max_w, round(im.height * max_w / im.width)), Image.LANCZOS)
        path = OUT / f"{name}{suffix}.webp"
        im.save(path, quality=78 if suffix else 72, method=6)
        total += path.stat().st_size
    # tiny square thumb for round category pills and order-sheet icons
    xs = ImageOps.fit(img, (128, 128), Image.LANCZOS)
    path = OUT / f"{name}-xs.webp"
    xs.save(path, quality=70, method=6)
    return total + path.stat().st_size


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    total = 0
    sizes = {}
    for name, (src, box) in REEL.items():
        im = Image.open(REELS / f"{src}.jpg").convert("RGB")
        s = im.width / 640
        im = im.crop(tuple(round(v * s) for v in box))
        total += save(im, name)
        sizes[name] = im.size
    for name, (src, box, *pad) in POST.items():
        im = Image.open(POSTS / f"{src}.jpg").convert("RGB")
        if box:
            im = im.crop(box)
        if pad:  # pad with white to width/height = pad[0], image centred
            w, h = im.size
            W, H = max(w, round(h * pad[0])), max(h, round(w / pad[0]))
            canvas = Image.new("RGB", (W, H), (255, 255, 255))
            canvas.paste(im, ((W - w) // 2, (H - h) // 2))
            im = canvas
        total += save(im, name)
        sizes[name] = im.size
    for name, (src, box) in WEB_PHOTOS.items():
        im = Image.open(WEB / f"{src}.jpg").convert("RGB")
        if box:
            im = im.crop(box)
        total += save(im, name)
        sizes[name] = im.size
    # aspect ratios for the site (width / height of the large file), so cards reserve space
    lines = ",\n".join(f'  "{k}": {round(w / h, 4)}' for k, (w, h) in sorted(sizes.items()))
    (ROOT / "content/photo-ratios.json").write_text("{\n" + lines + "\n}\n", encoding="utf-8")
    print(f"{len(sizes)} photos, {total // 1024} KB in public/img")


if __name__ == "__main__":
    main()
    list_md()


def list_md() -> None:
    """content/photo-md.json: photos that have a 720 px twin (lib/asset.ts adds it to srcset)."""
    import json
    names = sorted(f.name[: -len("-md.webp")] for f in OUT.glob("*-md.webp"))
    (OUT.parent.parent / "content" / "photo-md.json").write_text(json.dumps(names) + "\n", encoding="utf-8")
