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
| `orders.html` | Track your order: every order placed from the bag, with a delivery timeline. With no shop back office, each order moves on one step every `trackingStepSeconds` (in `config.js`, 60 by default), so it goes from placed to delivered in four minutes while the page updates itself. Links straight to one order with `orders.html#ORD-…`. |
| `about.html` | About us: the problem, vision and mission, how the business works and makes money, who it is for, six-month goals, SDG 12, the team and contact. |
| `faq.html` | Common questions about ordering, paying, delivery, returns, selling scraps, rewards and the products. |
| `policies.html` | Returns and refunds, delivery, privacy and terms. |
| `rewards.html` | Points, scratch cards, coupons and milestones, for shoppers and for scrap sellers (`rewards.html#sell`). |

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
| Products and prices | `js/data/products.js`, with a picture at `assets/products/<id>.webp` |
| Products the team made (shown first and under the shop's "Newest" filter, with a photo-style picture) | add `team: true` to the product in `js/data/products.js` |
| Scrap rates per kg, sample lots | `js/data/fabrics.js` |
| Points, scratch card prizes, coupons, milestones, free products for sellers, bank payout minimum | `js/data/rewards.js` |
| Scrap pickup days and time slots | `pickupDays` and `pickupSlots` in `js/data/config.js` |
| The team on the About us page (hidden while empty) | `js/data/team.js` |
| Delivery times, return rules, privacy and terms | `policies.html`, and the matching answers in `faq.html` |
| Header and footer | `js/core/layout.js` |
| Colours | the `:root` block in `css/base.css` |

The picture and text shown when someone shares a link come from the `og:` tags at the top of each page. If the site moves to a new address, replace `https://anilgorebal.github.io/kala-weave/` in all four pages.

To add a product, put `my-product.webp` in `assets/products/` and add a line with `id: "my-product"` to `products.js`.

## Before going live

- **Scrap rates are placeholders.** Set real ones in `js/data/fabrics.js`.
- **Cloth used per product is an estimate** (`fabricKg` in `js/data/products.js`). It affects the "my own cloth" price.
- **There is no server yet.** The bag and listings are saved in each visitor's own browser, so one person's listing is not visible to anyone else. The sell form also opens WhatsApp with the details filled in, so offers do reach you. `js/core/store.js` is the one file to connect to a database.
- **There is no payment gateway.** The bag opens WhatsApp with the order filled in, sent to the number in `config.js`. After that the bag shows how to pay by UPI to the `upi` ID in `config.js`: a QR code on computers, a UPI app button on Android, and Google Pay, PhonePe and Paytm buttons on iPhone. The site is not told when someone pays: match payments to orders in your bank or UPI app using the order ref (`ORD-…`), which is in both the WhatsApp message and the UPI note. A business UPI ID works with more apps than a personal one.
- **Rewards are kept in each visitor's browser, like the bag.** Points are given when someone presses "Order on WhatsApp" or offers scraps, not when they pay or hand scraps over, and a visitor who knows how could edit them. Every coupon code, points spend and rewards ID is written into the WhatsApp message, so check them in the chat before honouring them. Points clear if the visitor clears their browser; their rewards ID lets you carry points over by hand.
- **Seller points can be paid to a bank account or UPI, or swapped for free products.** Both are requests sent on WhatsApp; nothing is paid automatically. Seller points are given for scraps *offered*, so before paying, match the kg in the request against pickups you actually made. Shopping points are a separate balance and can never be withdrawn.
- **The policies are drafts.** Delivery times, the 7-day return window and the refund timing in `policies.html` were written to fit how the site works; check them before relying on them. `faq.html` repeats the bulk discounts and reward numbers as plain text, so update it if you change `config.js` or `rewards.js`.
- Sample lots cannot be ordered. Remove them from `js/data/fabrics.js` when real listings exist.

## Browser notes

GitHub Pages lets browsers keep each file for 10 minutes. Every CSS and JS link in the pages ends in `?v=2` so that visitors get the new files after an update: when you publish changes, raise the number in all the `.html` files (for example, replace `?v=3` with `?v=4` everywhere). The pages themselves can still take up to 10 minutes to refresh; Ctrl+F5 loads them at once.

Edge refraction on the glass works in Chrome and Edge. Safari and Firefox show frosted glass instead. Visitors who ask their device for less motion see the finished product, not the animation.

The Archivo font is licensed under the SIL Open Font License 1.1.
