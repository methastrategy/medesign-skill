# Thai & Latin Bilingual Typography

## 1. Script & Glyph Calibration
- **Line Height:** Thai vowels and tone marks (`ิ ี ึ ื ุ ู ่ ้ ๊ ๋`) stack vertically above and below base consonants. Use `line-height: 1.55–1.75` for Thai body copy and `1.25–1.35` for Thai display headings (tighter `1.1` Latin leading clips Thai tone marks).
- **Letter Spacing:** Keep `letter-spacing: normal` (`0`) on Thai text — negative tracking breaks Thai vowel attachment and ligatures, and positive tracking fragments syllables. Reserve tight tracking (`-0.02em` to `-0.03em`) strictly for Latin display headings.
- **Font Pairing & Optical Matching:** Pair a dedicated Thai-native typeface (e.g., *IBM Plex Sans Thai*, *Noto Sans Thai*, *Sarabun*, *Anuphan*, *Line Seed Sans TH*) with a compatible Latin face so x-height and stroke weight stay balanced across mixed Thai–English sentences.

## 2. Measure, Wrapping & Numbers
- Constrain mixed Thai–Latin prose measure to `55ch–72ch` (`<= 80ch` max) for comfortable scanning.
- Lay out and test with **real Thai + Latin headings, dates, error messages, and the longest action button label** before shipping.
- Wrap labels at natural phrase boundaries; never truncate critical button labels or status badges into `...` on `375px` mobile screens.
- Use `font-variant-numeric: tabular-nums` on numeric tables, prices, coordinates, and live counters while keeping surrounding Thai prose cadence natural.
