// NokshaIQ mockup: SAMPLE data only. Nothing here is a real forecast.
// Demo "today" is fixed so countdowns line up with the pitch deck.
const DEMO_TODAY = new Date(2027, 0, 2); // 2 Jan 2027
const YEAR_START = new Date(2027, 0, 1);
const WEEKS = 52;

const weekOf = (d) => Math.floor((d - YEAR_START) / (7 * 864e5));

// Approximate 2027 dates. Lunar dates depend on the moon sighting.
const FESTIVALS = [
  { id: "falgun", en: "Pohela Falgun + Valentine's", bn: "পহেলা ফাল্গুন ও ভালোবাসা দিবস", date: new Date(2027, 1, 14) },
  { id: "feb21", en: "International Mother Language Day", bn: "আন্তর্জাতিক মাতৃভাষা দিবস", date: new Date(2027, 1, 21) },
  { id: "eidf", en: "Eid-ul-Fitr (approx.)", bn: "ঈদুল ফিতর (আনুমানিক)", date: new Date(2027, 2, 10) },
  { id: "mar26", en: "Independence Day", bn: "স্বাধীনতা দিবস", date: new Date(2027, 2, 26) },
  { id: "boishakh", en: "Pohela Boishakh", bn: "পহেলা বৈশাখ", date: new Date(2027, 3, 14) },
  { id: "eida", en: "Eid-ul-Adha (approx.)", bn: "ঈদুল আযহা (আনুমানিক)", date: new Date(2027, 4, 17) },
  { id: "puja", en: "Durga Puja (Oct, approx.)", bn: "দুর্গাপূজা (অক্টোবর, আনুমানিক)", date: new Date(2027, 9, 10) },
  { id: "dec16", en: "Victory Day", bn: "বিজয় দিবস", date: new Date(2027, 11, 16) },
];
const SEASONS = [
  { en: "Winter + weddings", from: 0, to: 7 }, { en: "Ramadan (approx.)", from: 5, to: 9 },
  { en: "Summer heat", from: 12, to: 22 }, { en: "Monsoon", from: 22, to: 38 },
  { en: "Winter + weddings", from: 45, to: 51 },
];
const FW = Object.fromEntries(FESTIVALS.map((f) => [f.id, weekOf(f.date)]));

// Demand index 0-100 per week = base + festival bumps + seasonal curves.
const circ = (a, b) => { const d = Math.abs(a - b); return Math.min(d, WEEKS - d); };
const bump = (c, amp, s = 1.6) => (w) => amp * Math.exp(-(circ(w, c) ** 2) / (2 * s * s));
const season = (c, amp, s) => (w) => amp * Math.exp(-(circ(w, c) ** 2) / (2 * s * s));

function makeAttr(key, en, bn, group, swatch, base, parts) {
  return { key, en, bn, group, swatch, curve: (w, shift = 0) => Math.min(100, base + parts.reduce((t, p) => t + p(w + shift), 0)) };
}
const A = [
  makeAttr("mustard", "Mustard yellow", "সরিষা হলুদ", "Colour", "#E2A400", 28, [bump(FW.falgun - 1, 62, 1.4), bump(FW.boishakh, 18)]),
  makeAttr("redwhite", "Red + white", "লাল-সাদা", "Colour", "#C8102E", 22, [bump(FW.boishakh - 1, 68, 1.5), bump(FW.puja, 25, 2)]),
  makeAttr("redgreen", "Red + green", "লাল-সবুজ", "Colour", "#006A4E", 15, [bump(FW.mar26, 55, 1), bump(FW.dec16, 60, 1)]),
  makeAttr("blackwhite", "Black + white", "সাদা-কালো", "Colour", "#222222", 24, [bump(FW.feb21 - 0.5, 55, 0.9)]),
  makeAttr("mint", "Mint green / pastels", "মিন্ট গ্রিন ও প্যাস্টেল", "Colour", "#8FD3B6", 26, [bump(FW.eidf - 2, 62, 2), bump(FW.eida - 1.5, 45, 1.8)]),
  makeAttr("maroon", "Maroon", "মেরুন", "Colour", "#6E1E3A", 18, [season(2, 55, 4), season(49, 50, 3.5), bump(FW.puja, 35, 1.8)]),
  makeAttr("cotton", "Cotton", "সুতি", "Fabric", "#D9CBB0", 25, [season(20, 55, 9), bump(FW.boishakh, 15)]),
  makeAttr("silk", "Silk", "সিল্ক", "Fabric", "#B5838D", 15, [bump(FW.eidf - 2, 30, 2), bump(FW.puja, 55, 2), season(0, 40, 4)]),
  makeAttr("linen", "Linen", "লিনেন", "Fabric", "#C9B79C", 10, [season(18, 55, 7)]),
  makeAttr("wool", "Wool / shawl", "উল ও শাল", "Fabric", "#7D7D7D", 10, [season(1, 85, 4.5)]),
  makeAttr("block", "Block print", "ব্লক প্রিন্ট", "Print", "#A0522D", 22, [bump(FW.falgun - 1, 50, 1.6), bump(FW.boishakh - 1, 70, 1.6)]),
  makeAttr("jamdani", "Jamdani motif", "জামদানি মোটিফ", "Print", "#4B6CB7", 14, [bump(FW.eidf - 2, 40, 2), bump(FW.puja, 60, 2), season(50, 35, 3)]),
  makeAttr("floral", "Floral", "ফুলেল", "Print", "#E07A9A", 24, [bump(FW.falgun - 1, 45, 1.5), bump(FW.eidf - 2, 50, 2)]),
  makeAttr("short", "Short sleeve", "হাফ হাতা", "Cut", "#F4A261", 15, [season(21, 60, 8)]),
  makeAttr("full", "Full sleeve", "ফুল হাতা", "Cut", "#264653", 20, [season(0, 50, 6), bump(FW.eidf - 2, 25, 2)]),
];
const ATTR = Object.fromEntries(A.map((a) => [a.key, a]));
// Last year (2026): lunar festivals fell ~11 days (~1.5 weeks) later.
const LUNAR_SHIFT = -1.5;
const lastYear = (a, w) => {
  const lunar = ["mint", "silk", "jamdani", "floral", "full"].includes(a.key);
  return Math.max(0, a.curve(w, lunar ? LUNAR_SHIFT : 0) * 0.92);
};

const PRODUCTS = [
  // img: free-licence product photos from Pexels, no people (see img/CREDITS.md)
  { id: 1, en: "Mustard silk saree", bn: "সরিষা-হলুদ সিল্ক শাড়ি", img: "img/silk-sarees.jpg", type: "saree", color: "#E2A400", colorName: "Mustard yellow", print: "Woven motif", pattern: "dots", fabric: "Silk", cut: "6-yard drape", stock: 6, price: 1350, attr: "mustard" },
  { id: 2, en: "Red party gown", bn: "লাল পার্টি গাউন", img: "img/red-dress.jpg", type: "kurti", color: "#B3122E", colorName: "Red", print: "Sequin embroidery", pattern: "none", fabric: "Net", cut: "Full length", stock: 10, price: 2400, attr: "maroon" },
  { id: 3, en: "Golden silk panjabi", bn: "সোনালি সিল্ক পাঞ্জাবি", img: "img/panjabi.jpg", type: "panjabi", color: "#B08A4A", colorName: "Gold", print: "Self-weave", pattern: "none", fabric: "Silk blend", cut: "Full sleeve, long", stock: 4, price: 2800, attr: "silk" },
  { id: 4, en: "Red silk saree", bn: "লাল সিল্ক শাড়ি", img: "img/red-saree.jpg", type: "saree", color: "#A51C30", accent: "#1F8A70", colorName: "Red, green border", print: "Paisley weave", pattern: "dots", fabric: "Silk", cut: "6-yard drape", stock: 3, price: 1900, attr: "redwhite" },
  { id: 5, en: "White cotton kurta", bn: "সাদা সুতি কুর্তা", img: "img/white-kurtas.jpg", type: "panjabi", color: "#F4F4F4", colorName: "White", print: "Plain", pattern: "none", fabric: "Cotton", cut: "Full sleeve, regular", stock: 5, price: 950, attr: "blackwhite" },
  { id: 6, en: "Grey wool shawl", bn: "ধূসর উলের শাল", img: "img/grey-shawl.jpg", type: "shawl", color: "#7D7D7D", colorName: "Grey", print: "Stripes", pattern: "none", fabric: "Wool", cut: "Wrap", stock: 12, price: 900, attr: "wool" },
  { id: 7, en: "Mint party dress", bn: "মিন্ট পার্টি ড্রেস", img: "img/mint-dress.jpg", type: "kurti", color: "#8FD3B6", colorName: "Mint green", print: "Plain", pattern: "none", fabric: "Georgette", cut: "Flutter sleeve", stock: 7, price: 2100, attr: "mint" },
  { id: 8, en: "Navy linen shirt", bn: "নেভি লিনেন শার্ট", img: "img/navy-shirt.jpg", type: "shirt", color: "#22335C", colorName: "Navy", print: "Plain", pattern: "none", fabric: "Linen", cut: "Short sleeve", stock: 9, price: 1200, attr: "linen" },
];

// Stock plan for the next ~14 weeks. Quantities are sample recommendations.
const PLAN = [
  { item: "Mustard-yellow cotton saree", bn: "সরিষা-হলুদ সুতি শাড়ি", fest: "falgun", qty: 30, lo: 1200, hi: 1500, orderBy: "15 Jan", conf: "High" },
  { item: "Yellow-orange block-print kurti", bn: "হলুদ-কমলা ব্লক প্রিন্ট কুর্তি", fest: "falgun", qty: 20, lo: 900, hi: 1100, orderBy: "15 Jan", conf: "High" },
  { item: "Black + white kurti", bn: "সাদা-কালো কুর্তি", fest: "feb21", qty: 15, lo: 800, hi: 1000, orderBy: "1 Feb", conf: "Medium" },
  { item: "Mint-green cotton panjabi", bn: "মিন্ট গ্রিন সুতি পাঞ্জাবি", fest: "eidf", qty: 40, lo: 1400, hi: 1800, orderBy: "10 Feb", conf: "High" },
  { item: "Pastel floral three-piece", bn: "প্যাস্টেল ফুলেল থ্রি-পিস", fest: "eidf", qty: 25, lo: 1800, hi: 2400, orderBy: "10 Feb", conf: "Medium" },
  { item: "Kids' matching Eid sets", bn: "বাচ্চাদের ম্যাচিং ঈদ সেট", fest: "eidf", qty: 15, lo: 700, hi: 1000, orderBy: "10 Feb", conf: "Medium" },
  { item: "Red + white Boishakh saree", bn: "লাল-সাদা বৈশাখী শাড়ি", fest: "boishakh", qty: 25, lo: 1100, hi: 1500, orderBy: "15 Mar", conf: "Medium" },
];
const CLEARANCE = [
  { item: "Red party gown", bn: "লাল পার্টি গাউন", stock: 10, price: 2400, off: 15, why: "Wedding season ends in Feb", whyBn: "বিয়ের মৌসুম ফেব্রুয়ারিতে শেষ" },
  { item: "Grey wool shawl", bn: "ধূসর উলের শাল", stock: 12, price: 900, off: 20, why: "Winter is ending", whyBn: "শীত শেষ হয়ে আসছে" },
];

// Scripted agent replies (the real agent is built Dec 11-20).
const AGENT = [
  {
    q: { bn: "ফাল্গুনের জন্য কী স্টক করব?", en: "What should I stock for Falgun?" },
    a: {
      bn: "পহেলা ফাল্গুন আর ৬ সপ্তাহ দূরে (১৪ ফেব্রুয়ারি)। আপনার দোকানের জন্য পরামর্শ:\n• সরিষা-হলুদ সুতি শাড়ি: ৩০টি, দাম ৳১,২০০–১,৫০০\n• হলুদ-কমলা ব্লক প্রিন্ট কুর্তি: ২০টি, দাম ৳৯০০–১,১০০\n• ফুলের মালা বা টিকলি দিয়ে বান্ডেল অফার রাখুন\n\nকেন: ফাল্গুনের ১–২ সপ্তাহ আগে হলুদ রঙের চাহিদা প্রায় ৩ গুণ বাড়ে (নমুনা ডেটা)।\nসময়মতো ডেলিভারির জন্য ১৫ জানুয়ারির মধ্যে অর্ডার দিন।",
      en: "Pohela Falgun is 6 weeks away (14 Feb). For your shop:\n• Mustard-yellow cotton sarees: 30, price ৳1,200–1,500\n• Yellow-orange block-print kurtis: 20, price ৳900–1,100\n• Bundle offer with flower crowns or tikli\n\nWhy: demand for yellow rises about 3× in the 1–2 weeks before Falgun (sample data).\nOrder by 15 January so stock arrives on time.",
    },
  },
  {
    q: { bn: "ঈদুল ফিতর ২০২৭-এর পরিকল্পনা", en: "Plan for Eid-ul-Fitr 2027" },
    a: {
      bn: "ঈদুল ফিতর ২০২৭ আনুমানিক ১০ মার্চ, গত ঈদের চেয়ে প্রায় ১১ দিন আগে। ভারী কাপড়ের চেয়ে হালকা সুতি বেশি চলবে।\n• মিন্ট গ্রিন সুতি পাঞ্জাবি: ৪০টি, ৳১,৪০০–১,৮০০\n• প্যাস্টেল ফুলেল থ্রি-পিস: ২৫টি, ৳১,৮০০–২,৪০০\n• বাচ্চাদের ম্যাচিং সেট: ১৫টি, ৳৭০০–১,০০০\n\nরমজান শুরু হলেই বিক্রি বাড়ে, তাই ১০ ফেব্রুয়ারির মধ্যে স্টক আনুন।",
      en: "Eid-ul-Fitr 2027 is around 10 March, about 11 days earlier than last Eid. Light cotton will sell better than heavy fabrics.\n• Mint-green cotton panjabis: 40, ৳1,400–1,800\n• Pastel floral three-pieces: 25, ৳1,800–2,400\n• Kids' matching sets: 15, ৳700–1,000\n\nSales rise as soon as Ramadan starts, so have stock in by 10 February.",
    },
  },
  {
    q: { bn: "কোনগুলোতে ছাড় দেওয়া উচিত?", en: "Which items should I discount?" },
    a: {
      bn: "যেগুলোর চাহিদা কমছে:\n• লাল পার্টি গাউন (স্টকে ১০টি): বিয়ের মৌসুম ফেব্রুয়ারিতে শেষ। এখনই ১৫% ছাড় দিন।\n• ধূসর উলের শাল (স্টকে ১২টি): শীত শেষ হয়ে আসছে। ২০% ছাড়ে ‘শীতের শেষ অফার’ দিন।\n\nসব বিক্রি হলে প্রায় ৳২৯,০০০ নগদ ফেরত আসবে, যা দিয়ে ফাল্গুনের স্টক কেনা যাবে।",
      en: "Items losing demand:\n• Red party gowns (10 in stock): wedding season ends in February. Discount 15% now.\n• Grey wool shawls (12 in stock): winter is ending. Run a 20% 'end of winter' offer.\n\nSelling these frees about ৳29,000 in cash for your Falgun stock.",
    },
  },
  {
    q: { bn: "সরিষা-হলুদ শাড়ির ফেসবুক পোস্ট লিখে দাও", en: "Write a Facebook post for the mustard sarees" },
    a: {
      bn: "🌼 ফাল্গুন এসে গেল! 🌼\nসরিষা-হলুদ সুতি শাড়ি, হাতের ব্লক প্রিন্টে। আরামদায়ক, রঙিন, একদম বসন্তের সাজ।\n💛 দাম: ৳১,৩৫০\n🚚 সারা দেশে ক্যাশ অন ডেলিভারি\nইনবক্স করুন অথবা কমেন্টে লিখুন “হলুদ”!\n#ফাল্গুন #পহেলাফাল্গুন #শাড়ি",
      en: "🌼 Falgun is here! 🌼\nMustard-yellow cotton saree, hand block-printed. Comfortable, colourful, made for spring.\n💛 Price: ৳1,350\n🚚 Cash on delivery across Bangladesh\nMessage us or comment “yellow” to order!\n#Falgun #PohelaFalgun #Saree",
    },
  },
];

// Impact: SAMPLE projection for the demo shop. "before" = last time the seller guessed;
// "after" = projected with NokshaIQ. The pilot will measure these from real sales.
const IMPACT_PRICE = 1400;      // average selling price per piece (sample)
const CLEARANCE_LOSS = 0.30;    // leftover stock is usually cleared at ~30% off (sample)
const IMPACT = [
  { fest: "Eid-ul-Fitr", bn: "ঈদুল ফিতর", bought: 120, leftBefore: 42, leftAfter: 14 },
  { fest: "Pohela Boishakh", bn: "পহেলা বৈশাখ", bought: 60, leftBefore: 21, leftAfter: 8 },
  { fest: "Durga Puja", bn: "দুর্গাপূজা", bought: 50, leftBefore: 15, leftAfter: 6 },
  { fest: "Winter season", bn: "শীতের মৌসুম", bought: 80, leftBefore: 28, leftAfter: 10 },
];
