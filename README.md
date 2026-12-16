# Kala Weave

Website for Kala Weave, which collects unused fabric offcuts in Koramangala, Bengaluru, and turns them into bags, furniture and décor.

Plain HTML, CSS and JavaScript. Nothing to install or build: double-click `index.html`.

## Pages

| Page | What it does |
| --- | --- |
| `index.html` | Landing page. The hero shows loose scraps flying together into a real product. |
| `shop.html` | 36 finished products with search, filters, sorting and a detail panel. |
| `marketplace.html` | Buy scrap lots, or list your own (`marketplace.html#sell`). |
| `estimate.html` | What scraps are worth, or what a custom piece costs (`estimate.html#make`). |

## Folders

```
assets/
  brand/       logo mark, wordmark and favicon (SVG)
  fonts/       Archivo, self-hosted
  hero/        product cut-outs used by the hero animation
  photos/      large photos
  products/    one image per product, named by product id
css/
  base.css         colours, fonts, text styles
  glass.css        the liquid glass surface
  components.css   header, buttons, cards, forms, bag, footer
  pages/           one file per page
js/
  data/      things you will edit: contact details, prices, rates, sample lots
  core/      shared code: glass, fabric drawing, pricing, bag, header and footer
  pages/     one file per page, plus hero.js
```

## Common changes

| To change | Edit |
| --- | --- |
| WhatsApp, email, Instagram, bulk discounts | `js/data/config.js` |
| Products and prices | `js/data/products.js` |
| Scrap rates per kg, sample lots | `js/data/fabrics.js` |
| Header and footer | `js/core/layout.js` |
| Colours | the `:root` block in `css/base.css` |

The picture and text shown when someone shares a link come from the `og:` tags at the top of each page. If the site moves to a new address, replace `https://anilgorebal.github.io/kala-weave/` in all four pages.

To add a product, put `my-product.webp` in `assets/products/` and add a line with `id: "my-product"` to `products.js`.

## Before going live

- **Scrap rates are placeholders.** Set real ones in `js/data/fabrics.js`.
- **Cloth used per product is an estimate** (`fabricKg` in `js/data/products.js`). It affects the "my own cloth" price.
- **There is no server yet.** The bag and listings are saved in each visitor's own browser, so one person's listing is not visible to anyone else. The sell form also opens WhatsApp with the details filled in, so offers do reach you. `js/core/store.js` is the one file to connect to a database.
- **There is no online payment.** The bag opens WhatsApp with the order filled in, sent to the number in `config.js`.
- Sample lots cannot be ordered. Remove them from `js/data/fabrics.js` when real listings exist.

## Browser notes

Edge refraction on the glass works in Chrome and Edge. Safari and Firefox show frosted glass instead. Visitors who ask their device for less motion see the finished product, not the animation.

The Archivo font is licensed under the SIL Open Font License 1.1.
