#!/usr/bin/env python3
"""
Curates authentic photographs extracted from the 2025 Erasmus+ PDF report
into public/images/2025/<slug>/ using macOS sips, deduplicating templates/logos.
"""
import hashlib
import json
import os
import re
import subprocess
from collections import Counter, defaultdict

RAW_DIR = "/tmp/erasmus_2025_raw_imgs"
OUT_ROOT = "public/images/2025"
MANIFEST_PATH = "src/data/years/2025-images.json"

SECTIONS = [
    ("portekiz-lousada", 4, 33),
    ("polonya-varsova", 34, 43),
    ("ispanya-sevilla", 44, 59),
    ("portekiz-montijo", 60, 73),
    ("danimarka-fredensborg", 74, 103),
    ("polonya-zamosc", 104, 116),
    ("macaristan-ogrenci", 117, 127),
    ("macaristan-ogretmen", 128, 136),
    ("hollanda-leerschool", 137, 158),
    ("hollanda-steam-kurs", 159, 171),
    ("yunanistan-ogrenci", 172, 184),
    ("yunanistan-ogretmen", 185, 198),
]

FILE_RE = re.compile(r"^img-(\d{3})-(\d+)\.jpe?g$", re.IGNORECASE)


def sha256_file(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def get_dims(path: str):
    try:
        res = subprocess.run(
            ["/usr/bin/sips", "-g", "pixelWidth", "-g", "pixelHeight", path],
            capture_output=True,
            text=True,
            check=True,
        )
        w = h = 0
        for line in res.stdout.splitlines():
            line = line.strip()
            if line.startswith("pixelWidth:"):
                w = int(line.split(":", 1)[1].strip())
            elif line.startswith("pixelHeight:"):
                h = int(line.split(":", 1)[1].strip())
        return w, h
    except Exception:
        return 0, 0


def resize_to_jpeg(src: str, dst: str, max_dim: int = 1400, quality: int = 78):
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    subprocess.run(
        [
            "/usr/bin/sips",
            "-Z",
            str(max_dim),
            "-s",
            "format",
            "jpeg",
            "-s",
            "formatOptions",
            str(quality),
            src,
            "--out",
            dst,
        ],
        capture_output=True,
        check=True,
    )


def main():
    if not os.path.isdir(RAW_DIR):
        raise SystemExit(f"Raw directory missing: {RAW_DIR}")

    files = sorted(os.listdir(RAW_DIR))
    records = []
    hash_counts = Counter()

    for fname in files:
        m = FILE_RE.match(fname)
        if not m:
            continue
        page = int(m.group(1))
        idx = int(m.group(2))
        path = os.path.join(RAW_DIR, fname)
        size = os.path.getsize(path)
        if size < 18000:
            continue
        digest = sha256_file(path)
        hash_counts[digest] += 1
        records.append({
            "fname": fname,
            "path": path,
            "page": page,
            "idx": idx,
            "size": size,
            "hash": digest,
        })

    print(f"Scanned {len(records)} JPEG files (>=18KB), {len(hash_counts)} unique hashes.")
    repeated = {h for h, c in hash_counts.items() if c > 2}
    print(f"Excluding {len(repeated)} template/logo hashes appearing >2 times.")

    manifest = {}
    os.makedirs(os.path.dirname(MANIFEST_PATH), exist_ok=True)

    for slug, p_start, p_end in SECTIONS:
        seen_hashes = set()
        candidates = []
        # Skip cover/closing pages for cover photo preference, keep content pages
        for r in records:
            if not (p_start <= r["page"] <= p_end):
                continue
            if r["hash"] in repeated or r["hash"] in seen_hashes:
                continue
            w, h = get_dims(r["path"])
            if w < 450 or h < 300:
                continue
            ratio = w / h if h else 0
            if ratio > 3.2 or ratio < 0.35:
                continue
            # Filter out flat solid/small-filesize low-info images
            seen_hashes.add(r["hash"])
            candidates.append({**r, "width": w, "height": h, "ratio": ratio})

        print(f"Section {slug:24s} (P{p_start:3d}-P{p_end:3d}): {len(candidates)} valid unique photos")
        if not candidates:
            manifest[slug] = {"cover": "", "gallery": []}
            continue

        # Pick cover: prefer landscape photo on content pages (p_start+2 .. p_end-1)
        content_landscape = [
            c for c in candidates
            if (p_start + 2 <= c["page"] <= p_end - 1) and 1.15 <= c["ratio"] <= 2.1
        ]
        if not content_landscape:
            content_landscape = [c for c in candidates if 1.05 <= c["ratio"] <= 2.3]
        if not content_landscape:
            content_landscape = candidates

        # Prefer crisp, substantial JPEGs (area * size proxy, favoring landscape >= 800px)
        content_landscape.sort(key=lambda c: (c["width"] >= 800, c["size"]), reverse=True)
        cover_cand = content_landscape[0]

        sec_dir = os.path.join(OUT_ROOT, slug)
        os.makedirs(sec_dir, exist_ok=True)
        cover_dst = os.path.join(sec_dir, "cover.jpg")
        resize_to_jpeg(cover_cand["path"], cover_dst, max_dim=1400, quality=80)
        cw, ch = get_dims(cover_dst)

        # Pick up to 8 evenly spaced gallery photos (prefer landscape/balanced, avoid extreme tall)
        gallery_pool = sorted(
            [c for c in candidates if c["hash"] != cover_cand["hash"] and 0.65 <= c["ratio"] <= 2.3],
            key=lambda c: (c["page"], c["idx"]),
        )
        # Prioritize content pages
        content_pool = [c for c in gallery_pool if p_start + 1 <= c["page"] <= p_end - 1]
        if len(content_pool) >= 5:
            gallery_pool = content_pool

        target_n = min(8, len(gallery_pool))
        selected = []
        if target_n > 0:
            if len(gallery_pool) <= target_n:
                selected = gallery_pool
            else:
                step = (len(gallery_pool) - 1) / float(target_n - 1)
                idxs = sorted({round(i * step) for i in range(target_n)})
                selected = [gallery_pool[i] for i in idxs]

        gallery_entries = [
            {
                "src": f"./images/2025/{slug}/cover.jpg",
                "page": cover_cand["page"],
                "width": cw,
                "height": ch,
            }
        ]
        for i, c in enumerate(selected, 1):
            fname = f"{i:02d}.jpg"
            dst = os.path.join(sec_dir, fname)
            resize_to_jpeg(c["path"], dst, max_dim=1280, quality=78)
            gw, gh = get_dims(dst)
            gallery_entries.append({
                "src": f"./images/2025/{slug}/{fname}",
                "page": c["page"],
                "width": gw,
                "height": gh,
            })

        manifest[slug] = {
            "cover": f"./images/2025/{slug}/cover.jpg",
            "gallery": gallery_entries,
        }

    with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
    print(f"Wrote manifest to {MANIFEST_PATH}")


if __name__ == "__main__":
    main()
