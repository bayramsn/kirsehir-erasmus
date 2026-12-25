#!/usr/bin/env python3
"""
Exports 100% verbatim page-by-page text for all 12 mobilities from the extracted
2025 PDF text (/tmp/erasmus_2025_rapor.txt) into src/data/years/2025-fulltext.json.
"""
import json
import os
import re

SRC_TXT = "/tmp/erasmus_2025_rapor.txt"
OUT_JSON = "src/data/years/2025-fulltext.json"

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

NOISE_EXACT = {
    "KIRŞEHİR İL MİLLİ EĞİTİM MÜDÜRLÜĞÜ",
    "KIRŞEHİR İL",
    "KIRŞEHİR",
    "MİLLİ",
    "İL MİLLİ",
    "EĞİTİMEĞİTİM",
    "MÜDÜRLÜĞÜ",
    "Salı, 23 Eylül",
}


def clean_lines(raw_page: str):
    out = []
    for line in raw_page.splitlines():
        cleaned = " ".join(line.replace("\ufeff", "").split()).strip()
        if not cleaned:
            continue
        if cleaned in NOISE_EXACT:
            continue
        if re.fullmatch(r"\d{1,3}", cleaned):
            continue
        out.append(cleaned)
    return out


def main():
    with open(SRC_TXT, encoding="utf-8", errors="replace") as f:
        pages = f.read().split("\x0c")

    result = {}
    total_pages = 0
    total_chars = 0

    for slug, start, end in SECTIONS:
        entries = []
        for pno in range(start, end + 1):
            lines = clean_lines(pages[pno - 1])
            if not lines:
                continue
            entries.append({"page": pno, "lines": lines})
            total_pages += 1
            total_chars += sum(len(l) for l in lines)
        result[slug] = entries

    os.makedirs(os.path.dirname(OUT_JSON), exist_ok=True)
    with open(OUT_JSON, "w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, indent=2)

    print(f"Wrote {OUT_JSON}: {len(result)} sections, {total_pages} pages, {total_chars} chars.")


if __name__ == "__main__":
    main()
