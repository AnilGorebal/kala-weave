/* Fabric types, rates and sample listings.
   RATES ARE PLACEHOLDERS (₹ per kg, clean medium offcuts). Replace them with the
   prices you actually agree with tailors and mills before going live. */
window.KW = window.KW || {};

KW.fabrics = {
  cotton:    { name: "Cotton",            rate: 35,  pattern: "gingham",  colour: "#c9553c", accent: "#f3ead9" },
  denim:     { name: "Denim",             rate: 40,  pattern: "twill",    colour: "#2c5282", accent: "#b9cbe0" },
  handloom:  { name: "Handloom and khadi", rate: 80, pattern: "kantha",   colour: "#d29a3c", accent: "#fbf3df" },
  linen:     { name: "Linen",             rate: 60,  pattern: "plain",    colour: "#d8cdb8", accent: "#8f8468" },
  silk:      { name: "Silk",              rate: 140, pattern: "ikat",     colour: "#a42f4d", accent: "#eab765" },
  wool:      { name: "Wool",              rate: 70,  pattern: "stripe",   colour: "#4f6350", accent: "#d9d3bf" },
  blend:     { name: "Cotton blend",      rate: 18,  pattern: "dots",     colour: "#35507c", accent: "#f4f1ea" },
  synthetic: { name: "Polyester",         rate: 12,  pattern: "block",    colour: "#7c4d79", accent: "#f0d9c8" }
};

KW.conditions = {
  clean: { name: "Clean cutting waste", note: "Unused, straight from the table", factor: 1 },
  mixed: { name: "Mixed or marked",     note: "Unsorted, small marks",           factor: 0.7 },
  used:  { name: "Washed, worn clothes", note: "Old garments, cleaned",          factor: 0.5 }
};

KW.sizes = {
  large:  { name: "Large pieces",  note: "Over 50 cm",  factor: 1.15 },
  medium: { name: "Medium pieces", note: "15 to 50 cm", factor: 1 },
  small:  { name: "Strips", note: "Under 15 cm", factor: 0.65 }
};

/* Sample lots so the marketplace is not empty. Marked as samples on the page.
   Delete them once real sellers have listed. */
KW.sampleLots = [
  { id: "s1",  title: "Indigo denim offcuts",      fabric: "denim",     kg: 12, priceKg: 48,  condition: "clean", size: "medium", place: "Koramangala", colour: "#2a4d7b", accent: "#b9cbe0" },
  { id: "s2",  title: "Red gingham shirting",      fabric: "cotton",    kg: 6,  priceKg: 45,  condition: "clean", size: "medium", place: "Ejipura",     colour: "#b8433f", accent: "#f7efe4" },
  { id: "s3",  title: "Ochre khadi end-bits",      fabric: "handloom",  kg: 4,  priceKg: 95,  condition: "clean", size: "large",  place: "Koramangala", colour: "#cf9634", accent: "#fdf4df" },
  { id: "s4",  title: "Silk blouse trimmings",     fabric: "silk",      kg: 2,  priceKg: 160, condition: "clean", size: "small",  place: "HSR Layout",  colour: "#9d2b49", accent: "#eab765" },
  { id: "s5",  title: "Washed blue jeans panels",  fabric: "denim",     kg: 18, priceKg: 25,  condition: "used",  size: "large",  place: "Koramangala", colour: "#7f9fc0", accent: "#e8eff6" },
  { id: "s6",  title: "Natural linen strips",      fabric: "linen",     kg: 5,  priceKg: 52,  condition: "clean", size: "small",  place: "Indiranagar", colour: "#d9cfbb", accent: "#93866a" },
  { id: "s7",  title: "Sofa-maker's wool ends",    fabric: "wool",      kg: 9,  priceKg: 78,  condition: "clean", size: "large",  place: "Ejipura",     colour: "#52684f", accent: "#dcd6c2" },
  { id: "s8",  title: "Dotted navy blend",         fabric: "blend",     kg: 14, priceKg: 22,  condition: "mixed", size: "medium", place: "Koramangala", colour: "#26406a", accent: "#f5f2ea" },
  { id: "s9",  title: "Coral block-print cotton",  fabric: "cotton",    kg: 7,  priceKg: 50,  condition: "clean", size: "medium", place: "HSR Layout",  colour: "#d4693f", accent: "#fbead8", pattern: "block" },
  { id: "s10", title: "Boutique lining, assorted", fabric: "synthetic", kg: 20, priceKg: 14,  condition: "mixed", size: "medium", place: "Koramangala", colour: "#8a5d86", accent: "#f2dfd0" },
  { id: "s11", title: "Striped shirting cotton",   fabric: "cotton",    kg: 10, priceKg: 42,  condition: "clean", size: "medium", place: "Koramangala", colour: "#5d86b0", accent: "#f8fafc", pattern: "stripe" },
  { id: "s12", title: "Ikat weaver's selvedge",    fabric: "handloom",  kg: 3,  priceKg: 90,  condition: "clean", size: "small",  place: "Indiranagar", colour: "#1f3b61", accent: "#e8c98c", pattern: "ikat" }
];
