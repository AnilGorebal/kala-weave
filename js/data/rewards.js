/* Rewards for shoppers and for people who sell us their scraps. Edit the numbers here.
   Shopping points and seller points are kept apart: shopping points only come off orders,
   seller points can go on a scrap payout, to a bank account or UPI, or buy free products.
   One point is worth pointValue rupees everywhere.

   Reward types used below:
     { type: "points", value: 50 }                  50 points straight away
     { type: "rate",   value: 0.1, minOrder: 500 }  10% off one order of ₹500 or more
     { type: "flat",   value: 150, minOrder: 800 }  ₹150 off one order of ₹800 or more
     { type: "gift",   label: "Free pouch set" }    sent with the next order
     { type: "perKg",  value: 2 }                   ₹2 more per kg on the next scrap offer
   Scratch prizes also have w: how often they come up, compared with the others. */
window.KW = window.KW || {};

KW.rewardRules = {
  pointValue: 1,
  couponDays: 60,               /* coupons from scratch cards and milestones last this long */

  shop: {
    rupeesPerPoint: 20,         /* 1 point for every ₹20 paid */
    redeemMin: 50,              /* points needed before they can be used */
    redeemMaxShare: 0.2,        /* points pay for at most 20% of an order */
    nextOrder: { type: "rate", value: 0.1, minOrder: 500, days: 30, after: 500 },  /* after an order of ₹500+, 10% off the next */
    scratchMin: 300,            /* every order of ₹300 or more earns a scratch card */
    scratch: [
      { w: 38, type: "points", value: 10 },
      { w: 26, type: "points", value: 25 },
      { w: 15, type: "flat", value: 50, minOrder: 400 },
      { w: 11, type: "rate", value: 0.05, minOrder: 300 },
      { w: 7,  type: "points", value: 100 },
      { w: 3,  type: "flat", value: 200, minOrder: 1000 }
    ],
    /* at: number of orders */
    milestones: [
      { at: 1,  type: "points", value: 50 },
      { at: 3,  type: "flat", value: 150, minOrder: 800 },
      { at: 5,  type: "gift", label: "Free pouch set with your next order" },
      { at: 10, type: "rate", value: 0.15, minOrder: 1000 },
      { at: 25, type: "gift", label: "Free tote bag with your next order" }
    ]
  },

  sell: {
    pointsPerKg: 2,             /* points for every kg offered */
    redeemMin: 50,              /* points needed before they can be added to a payout */
    withdrawMin: 100,           /* fewest points that can be sent to a bank account or UPI */

    /* Products a seller can take for points instead of money. A product costs its price
       times productRate in points: 0.8 means a ₹299 pouch set costs 239 points. */
    productRate: 0.8,
    freeProducts: ["coasters", "pot-holders", "diary-cover", "pouch-set", "wall-pockets", "storage-basket", "tote-bag", "floor-cushion"],

    nextOffer: { type: "perKg", value: 1, days: 30 },  /* after every offer, ₹1 more per kg on the next one */
    scratchMinKg: 2,            /* every offer of 2 kg or more earns a scratch card */
    scratch: [
      { w: 40, type: "points", value: 5 },
      { w: 30, type: "points", value: 15 },
      { w: 18, type: "perKg", value: 2 },
      { w: 9,  type: "points", value: 50 },
      { w: 3,  type: "perKg", value: 5 }
    ],
    /* at: total kg offered */
    milestones: [
      { at: 10,  type: "points", value: 25 },
      { at: 25,  type: "perKg", value: 3 },
      { at: 50,  type: "gift", label: "Free pouch set at your next pickup" },
      { at: 100, type: "points", value: 200 },
      { at: 250, type: "gift", label: "Free tote bag at your next pickup" }
    ]
  }
};
