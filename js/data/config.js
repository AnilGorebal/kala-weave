/* Business settings. Edit this file to change contact details, rates and discounts. */
window.KW = window.KW || {};

KW.config = {
  brand: "Kala Weave",
  area: "Koramangala, Bengaluru",

  /* Leave blank until you have them. While blank, the site hides the link
     and offers "Copy details" instead.
     whatsapp: country code + number, digits only, e.g. "919800000000" */
  whatsapp: "916361849956",
  /* UPI ID customers pay to, and the name their app shows. Leave upi blank to hide UPI payment.
     A business UPI ID (PhonePe Business, Paytm for Business, Google Pay for Business) is accepted by
     more apps than a personal one when the amount is filled in. */
  upi: "6361849956-2@ybl",
  upiName: "Kala Weave",
  email: "",
  instagram: "",

  /* Order tracking moves each order on by one step (paid, packed, shipped, delivered)
     every this many seconds after it is placed, so the whole journey can be shown live. */
  trackingStepSeconds: 60,

  /* Scrap pickup: sellers choose one of the next pickupDays days (starting tomorrow) and a time slot. */
  pickupDays: 7,
  pickupSlots: {
    morning:   { name: "Morning",   note: "9 am to 12 noon" },
    afternoon: { name: "Afternoon", note: "12 noon to 3 pm" },
    evening:   { name: "Evening",   note: "3 pm to 6 pm" }
  },

  /* Estimates are shown as a range: 0.12 means 12% either side. */
  estimateSpread: 0.12,

  /* Bulk discount on finished products: [minimum quantity, discount] */
  bulkDiscounts: [[50, 0.15], [25, 0.10], [10, 0.05]],

  /* Most that a customer's own fabric can take off a product's price. */
  ownFabricMaxCredit: 0.25
};
