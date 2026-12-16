/* Business settings. Edit this file to change contact details, rates and discounts. */
window.KW = window.KW || {};

KW.config = {
  brand: "Kala Weave",
  area: "Koramangala, Bengaluru",

  /* Leave blank until you have them. While blank, the site hides the link
     and offers "Copy details" instead.
     whatsapp: country code + number, digits only, e.g. "919800000000" */
  whatsapp: "916361849956",
  email: "",
  instagram: "",

  /* Estimates are shown as a range: 0.12 means 12% either side. */
  estimateSpread: 0.12,

  /* Bulk discount on finished products: [minimum quantity, discount] */
  bulkDiscounts: [[50, 0.15], [25, 0.10], [10, 0.05]],

  /* Most that a customer's own fabric can take off a product's price. */
  ownFabricMaxCredit: 0.25
};
