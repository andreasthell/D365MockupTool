# Uppmätta mått

Uppmätt pixel för pixel i referensbilderna (125 %) och omräknat till 100 % (÷ 1,25).
Komponenterna i `src/d365/` använder dessa värden × `--s` (projektets skalning) och är kontrollerade
genom att renderas bredvid utsnitt ur referenserna (avvikelse ≤ 1 px vid 125 %).

## Färger
| Vad | Färg |
|---|---|
| Etikett | `#605e5c`, semibold (600) |
| Värde, rubriker | `#201f1e` |
| Accent: länkar, toggle på, fokusram | `#2266e3` |
| Markerad gridrad | `#d8e4fb` (accent 18 % mot vitt) |
| Inmatningsram / understrykning | `#605e5c`, 1 px |
| Skrivskyddat fält | `#f3f2f1` |
| FastTab-avdelare, chevronknapp | `#bebbb8` |
| Gridram och rubrikunderkant | `#d3d3d3` |
| Sidbakgrund | `#faf9f8` |

## Fält
| Mått | 125 % | 100 % |
|---|---|---|
| Etikett: teckenstorlek | – | 12 px, radhöjd 16 px |
| Etikettens överkant (glyf) → inmatningsrutans överkant | 17 px | ~13,5 px |
| Inmatningsruta (redigeringsläge) höjd | 37 px | 30 px, hörnradie 3 px |
| Värdets vänsterkant innanför ram | 8 px | ~6 px |
| Visningsläge: etikett → värde → understrykning | 32 / 57 px | ~25,5 / 45,5 px |
| Värde: teckenstorlek | – | 14 px |
| Chevron i dropdown/lookup | ~17 × 9 px | ~13,5 × 7 px, 5,5 px från högerkant |
| Avstånd mellan fält (redigeringsläge, etikett till etikett) | 71–74 px | ~57–59 px |
| Typisk fältbredd | 203 / 276 px | 162 / 221 px |

## Toggle
| Mått | 125 % | 100 % |
|---|---|---|
| Spår | 46 × 25 px | 37 × 20 px |
| Etikett (glyf) → spårets överkant | 23 px | ~18,5 px |
| Spår → text "Yes"/"No" | 15 px | 12 px |

## FastTab
| Mått | 125 % | 100 % |
|---|---|---|
| Rubrikrad höjd | 55 px | 44 px |
| Titel | – | 15 px semibold, 10 px från kortkant |
| Chevronknapp | 32 × 37 px | 26 × 30 px, ram `#bebbb8` |
| Avstånd mellan kort | 8 px | ~6 px (skugga emellan) |
| Kortets hörnradie | ~10 px | 8 px |
| Kortskugga | 5–7 px runt om, mörkast nedtill | `0 0 2px rgba(0,0,0,.16), 0 2px 4px rgba(0,0,0,.08)` |

## Grid
| Mått | 125 % | 100 % |
|---|---|---|
| Rubrikrad | 40 px | 32 px, 12 px semibold |
| Datarad | 41 px | 33 px, 14 px |
| Luft mellan rubrik och första rad | ~10 px | 8 px |
| Markeringscirkel | 22 px | 18 px, 11 px från vänsterkant |
| Första textkolumnens vänsterkant | 56 px | 45 px |

## Navigeringsfönster, menylänkar och tiles
Uppmätt mot skärmdumpar som inte är incheckade (de innehåller data från en icke-demomiljö).
Måtten är normaliserade mot D365:s topprad (48 px vid 100 %).

| Mått | 100 % |
|---|---|
| Navigeringsfönster: bredd, bakgrund | ~254 px, `#f3f2f1` |
| Navigeringsfönster: rad | 40 px, ikon ~22 px från vänster, text vid 46 px (även underpunkter), 14 px |
| Menylänkar: länkrad | 32 px (39 px med ikon), 14 px, accentfärg |
| Menylänkar: grupprad | 37 px, chevron 16 px, text 20 px efter chevron; nivå 0 semibold |
| Menylänkar: indrag | text på nivå n ≥ 1 vid 26 + 20·(n−1) px; ikonlänk: ikon +9 px, text +45 px |
| Tile | 120 × 120 px, 10 px mellanrum, accentfärg, radie ~2 px |
| Tile: innehåll | ikon ~30 px uppe till vänster, text 14/20 px vit, nederkant ~7 px |
| Tile med fokus | vit innerram 1 px, 2 px in |

