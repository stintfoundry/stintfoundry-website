# CAST_004 Foundry Link

Product sheet: the copy and data to enter in Shopify, and how the piece is made. The name is provisional; change it here, in Shopify and in `src/lib/commerce/providers/mock.ts` together.

## Shopify

| Field | Value |
|---|---|
| Title | Foundry Link |
| Handle | `foundry-link` |
| Price | 45,00 € (VAT included) |
| Variant | One length: 50 cm (`Length` / `Largo`) |
| SKU | `CAST_004-50` |
| Metafield `custom.code` | `CAST_004` |
| Metafield `custom.weight_grams` | Weigh the first assembled piece |
| Metafield `custom.tagline` | see below |
| Product type | Necklace |
| Tags | `pendant`, `HEAT_01` |

### Copy, English

- **Tagline:** Our mark, cut in 3 mm of steel.
- **Description:** The Stint Foundry mark, laser cut from 3 mm 316L stainless steel and set between two lengths of 2.6 mm trace chain. Sweat, salt and water don't change it. Leave it on.
- **SEO title:** CAST_004 Foundry Link, 316L steel necklace
- **SEO description:** The Stint Foundry mark in 3 mm 316L stainless steel on a 50 cm trace chain. Made to stay on, whatever you go through.

### Copy, Spanish

- **Tagline:** Nuestra marca, cortada en 3 mm de acero.
- **Description:** La marca de Stint Foundry, cortada con láser en acero inoxidable 316L de 3 mm y montada entre dos tramos de cadena forzada de 2,6 mm. Ni el sudor, ni la sal, ni el agua la cambian. Leave it on.
- **SEO title:** CAST_004 Foundry Link, collar de acero 316L
- **SEO description:** La marca de Stint Foundry en acero inoxidable 316L de 3 mm, con cadena forzada de 50 cm. Hecho para no quitártelo, pases por lo que pases.

### Specs (product page)

| | English | Spanish |
|---|---|---|
| Material | 316L stainless steel | Acero inoxidable 316L |
| Pendant | 20 × 5.8 mm, 3 mm thick | 20 × 5,8 mm, 3 mm de grosor |
| Chain | Trace, 2.6 mm | Forzada, 2,6 mm |
| Length | 50 cm | 50 cm |
| Clasp | Lobster, 11 mm | Mosquetón, 11 mm |

## Production

| Part | Spec | Supplier |
|---|---|---|
| Pendant | `CAST_004_connector-pendant_20mm_3mm_v2.dxf`: logo 20 mm wide (23.9 × 5.85 mm with the rings), holes Ø1.6 mm, corners r 0.1 mm. 316L 2B vibrated, 3 mm | Laserboost |
| Chain | 316L trace chain 2.6 mm (CHR-975), 2 × ~24 cm | Perles & Co |
| Jump rings | 316L, 6 × 0.8 mm to the pendant (test 5 × 0.7 and 7 × 0.8 too), 5 × 0.6 mm to the clasp | Perles & Co |
| Clasp | 316L lobster, 11 mm (CLS-005-G10) | Perles & Co |

Assembly: sand the laser-cut edges (400, 800, 1000 grit), open each jump ring sideways with two pliers, link pendant and chain, close the rings with the ends pressed past each other so no gap is left.

Costs and margin are in `private/gastos.md` (not in git).
