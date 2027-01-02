# SEO and editorial research

## Fragrance reference confidence

| AZRA catalogue identity | Public name | Candidate reference | Confidence and evidence |
|---|---|---|---|
| `oriental-oud` | Oriental Oud | None named | Low. The product label and catalogue use a broad oud descriptor; no house, version, notes or packaging text identifies a specific source. |
| `oud-noor` | Oud Noor | None named | Low. “Oud” is broad and the available catalogue contains no specific reference or documented notes. |
| `rose-milk` | Rose Milk | None named | Low. The name is not unique and no label or product record identifies a particular fragrance. |
| `hugo-boss` | Sage Reserve | BOSS fragrance family, exact product unknown | Low. The source catalogue says “Hugo Boss” without a product/version. The official house has multiple fragrances; no match evidence was supplied. |
| `dolce-vita` | Golden Reverie | Dior Dolce Vita is a possible name match | Low to moderate, not enough to claim. Dior’s official Dolce Vita exists and describes a fruity floral, peach/rose/vanilla/woods character, but the AZRA record only says “Dolce Vita” and contains no Dior qualifier, packaging text or note match. |

References: [HUGO BOSS BOSS Bottled](https://www.hugoboss.com/boss-bottled-eau-de-toilette-200ml/hbeu58002963_999.html) and [Dior Dolce Vita](https://www.dior.com/en_int/beauty/products/dolce-vita-Y0000410.html). The public pages do not present either as a verified AZRA match. No AZRA-specific top, heart or base notes are documented. No note pyramid is invented or borrowed from a reference product.

The public names Sage Reserve and Golden Reverie keep the original product IDs and URLs while avoiding the former third-party names as AZRA product brands. The source records remain documented above; neither public name makes a scent-family or formula claim.

## Editorial sources

- [IFRA Standards use](https://ifrafragrance.org/using-the-standards) and [IFRA fragrance questions](https://ifrafragrance.org/about-fragrance/this-is-a-fragrance-2): general ingredient safety, natural/synthetic material context and limitations.
- [FDA: Fragrances in Cosmetics](https://www.fda.gov/cosmetics/cosmetic-ingredients/fragrances-cosmetics) and [Using Cosmetics Safely](https://www.fda.gov/cosmetics/resources-consumers-cosmetics/using-cosmetics-safely): general labeling and consumer-use context.
- [Missouri Botanical Garden: Glossary of Perfumery Techniques](https://www.missouribotanicalgarden.org/Portals/0/Museum/2025/Sachs_SmellingTheBouquet_Digital.pdf): extraction examples.
- [WMO Dhaka climatology](https://worldweather.wmo.int/en/city.html?cityId=1163): local climate context, not fragrance performance.
- [Google AI content guidance](https://developers.google.com/search/docs/fundamentals/using-gen-ai-content), [AI features guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide), and [Product structured data](https://developers.google.com/search/docs/appearance/structured-data/product): publication and markup checks.

## Original image inventory

The Stitch Journal design references are the desktop and mobile `code.html` files for `azra_the_fragrance_journal`, all eight `azra_journal_*` article folders, and `azra_fragrance_exhibition`. Only the editorial layouts and matching image assets were adapted; Stitch copy was not treated as factual authority. Eight distinct cover images are deduplicated and optimized as local WebP files in `assets/journal/features/`:

| Article | Stitch source | Published asset | Dimensions |
| --- | --- | --- | ---: |
| The Stories Behind Five Famous Fragrances | `azra_journal_stories_behind_five_fragrances_desktop/images/image_1.png` | `stories-behind-five-fragrances.webp` | 896×1200 |
| How Perfume Is Made | `azra_journal_how_perfume_is_made_desktop/images/image_1.png` | `how-perfume-is-made.webp` | 896×1200 |
| How AZRA's Inspired Fragrances Are Prepared | `azra_journal_how_azra_sprays_are_prepared_desktop/images/image_1.png` | `how-azra-inspired-fragrances-are-prepared.webp` | 1200×896 |
| Understanding Top, Heart and Base Notes | `azra_journal_top_heart_base_notes_desktop/images/image_1.png` | `top-heart-base-notes.webp` | 896×1200 |
| How to Layer Spray Fragrances | `azra_journal_layering_spray_fragrances_desktop/images/image_1.png` | `layering-spray-fragrances.webp` | 896×1200 |
| Wearing Fragrance in Bangladesh's Heat and Humidity | `azra_journal_fragrance_in_bangladesh_humidity_desktop/images/image_1.png` | `fragrance-in-bangladesh-humidity.webp` | 1200×896 |
| Combining Oud, Floral and Fresh Fragrances | `azra_journal_combining_oud_floral_fresh_desktop/images/image_1.png` | `combine-oud-floral-fresh.webp` | 1024×1024 |
| How to Choose an Inspired Fragrance | `azra_journal_choosing_an_inspired_fragrance_desktop/images/image_1.png` | `choosing-inspired-fragrance.webp` | 896×1200 |

The homepage Journal section follows `azra_fragrance_exhibition_desktop` and `_mobile`; the referenced card artwork in `images/image_14.png` through `image_17.png` corresponds to its editorial image direction. Images are compressed WebP still lifes with descriptive alt text, intrinsic dimensions in generated HTML, and lazy loading on cards. No embedded base64, Stitch preview screenshots, external stock images, people, animals, competitor images, fragrance-house bottles or fabricated AZRA packaging are shipped. The first story image is shared between the landing feature and its article instead of duplicated.
