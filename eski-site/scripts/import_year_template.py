#!/usr/bin/env python3
"""
Reusable template for importing additional Erasmus+ accreditation PDF reports
(e.g., 2021, 2022, 2023, 2024) into the portal.

Usage:
  python3 scripts/import_year_template.py --year 2024 --pdf "/path/to/2024.pdf"

Steps performed:
  1. Extracts layout-preserving text via `pdftotext -layout` to /tmp/erasmus_<year>.txt
  2. Extracts embedded JPEGs via `pdfimages -j -p` to /tmp/erasmus_<year>_raw_imgs/
  3. Prints page-by-page section headers so you can map page ranges to Mobility objects
     in `src/data/years/<year>.ts` and register the year in `src/data/years/index.ts`.
"""
import argparse
import os
import subprocess


def main():
    parser = argparse.ArgumentParser(description="Prepare an Erasmus+ year PDF for import.")
    parser.add_argument("--year", type=int, required=True, help="Accreditation year (e.g. 2021..2024)")
    parser.add_argument("--pdf", required=True, help="Path to the yearly PDF report")
    args = parser.parse_args()

    txt_out = f"/tmp/erasmus_{args.year}_rapor.txt"
    img_dir = f"/tmp/erasmus_{args.year}_raw_imgs"
    os.makedirs(img_dir, exist_ok=True)

    print(f"[1/2] Extracting text to {txt_out} ...")
    subprocess.run(["pdftotext", "-layout", args.pdf, txt_out], check=True)

    print(f"[2/2] Extracting embedded images to {img_dir} ...")
    subprocess.run(["pdfimages", "-j", "-p", args.pdf, os.path.join(img_dir, "img")], check=True)

    with open(txt_out, encoding="utf-8", errors="ignore") as f:
        pages = f.read().split("\x0c")

    print(f"\nDetected {len(pages) - 1} pages. Previewing first 3 non-empty lines per page:\n")
    for idx, page in enumerate(pages[:-1], 1):
        lines = [" ".join(l.split()) for l in page.splitlines() if l.strip()]
        if lines:
            print(f"P{idx:03d}: {' | '.join(lines[:3])[:140]}")

    print(
        f"\nNext steps:\n"
        f"  1. Copy scripts/curate_2025_photos.py for {args.year} with the mapped section page ranges.\n"
        f"  2. Create src/data/years/{args.year}.ts following src/data/years/2025.ts.\n"
        f"  3. Register year {args.year} in src/data/years/index.ts with status: 'published'."
    )


if __name__ == "__main__":
    main()
