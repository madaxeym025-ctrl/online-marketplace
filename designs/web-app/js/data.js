/* Sample data, product drawings and the pricing rules. Nothing here talks to a server. */

/* ---------- Drawings: each is SVG markup in a 200 x 200 box ---------- */
const ART = {
  headphones: '<path d="M46 118V98a54 54 0 0 1 108 0v20" fill="none" stroke="#334155" stroke-width="10"/><rect x="34" y="106" width="30" height="50" rx="13" fill="#0f172a"/><rect x="136" y="106" width="30" height="50" rx="13" fill="#0f172a"/><rect x="58" y="110" width="9" height="42" rx="4" fill="#94a3b8"/><rect x="133" y="110" width="9" height="42" rx="4" fill="#94a3b8"/>',
  speaker: '<rect x="52" y="40" width="96" height="124" rx="22" fill="#be123c"/><rect x="60" y="48" width="80" height="108" rx="16" fill="#9f1239"/><circle cx="100" cy="116" r="30" fill="#4c0519"/><circle cx="100" cy="116" r="19" fill="#881337"/><circle cx="100" cy="116" r="7" fill="#fecdd3"/><circle cx="100" cy="68" r="11" fill="#4c0519"/><circle cx="100" cy="68" r="4" fill="#fecdd3"/>',
  charger: '<path d="M84 30v28M116 30v28" stroke="#94a3b8" stroke-width="9"/><rect x="56" y="54" width="88" height="96" rx="18" fill="#e2e8f0"/><rect x="56" y="54" width="22" height="96" rx="11" fill="#f1f5f9"/><rect x="84" y="112" width="32" height="13" rx="6.5" fill="#334155"/><circle cx="100" cy="88" r="4" fill="#16a34a"/><path d="M100 150v10c0 14 34 4 34 20" fill="none" stroke="#475569" stroke-width="6" stroke-linecap="round"/>',
  powerbank: '<rect x="60" y="32" width="80" height="136" rx="16" fill="#1e3a8a"/><rect x="60" y="32" width="24" height="136" rx="12" fill="#1d4ed8"/><rect x="88" y="42" width="24" height="8" rx="4" fill="#0f172a"/><g fill="#bfdbfe"><circle cx="86" cy="146" r="4"/><circle cx="98" cy="146" r="4"/><circle cx="110" cy="146" r="4"/></g><circle cx="122" cy="146" r="4" fill="#3b82f6"/>',
  lamp: '<ellipse cx="96" cy="164" rx="36" ry="8" fill="#475569"/><path d="M96 162 72 104l42-42" fill="none" stroke="#64748b" stroke-width="7" stroke-linejoin="round"/><circle cx="72" cy="104" r="7" fill="#334155"/><path d="m100 50 26-14 30 46-46 18z" fill="#b45309"/><path d="m110 100 46-18 4 7-46 18z" fill="#fde68a"/>',
  chair: '<path d="M100 122v32M100 154l-36 14M100 154l36 14M100 154v18" stroke="#475569" stroke-width="7" stroke-linecap="round"/><g fill="#0f172a"><circle cx="64" cy="170" r="6"/><circle cx="136" cy="170" r="6"/><circle cx="100" cy="174" r="6"/></g><rect x="64" y="26" width="72" height="76" rx="18" fill="#0f766e"/><rect x="72" y="34" width="56" height="60" rx="13" fill="#0d9488"/><rect x="54" y="106" width="92" height="20" rx="10" fill="#115e59"/><path d="M52 108V82h14M148 108V82h-14" fill="none" stroke="#334155" stroke-width="7" stroke-linejoin="round"/>',
  notebook: '<rect x="64" y="40" width="88" height="118" rx="7" fill="#fcd34d"/><rect x="56" y="46" width="88" height="118" rx="7" fill="#fff" stroke="#cbd5e1" stroke-width="2"/><rect x="48" y="38" width="88" height="118" rx="7" fill="#c2410c"/><rect x="48" y="38" width="16" height="118" rx="7" fill="#7c2d12"/><rect x="76" y="58" width="46" height="24" rx="3" fill="#fff7ed"/><path d="M84 67h30M84 74h18" stroke="#c2410c" stroke-width="3"/>',
  clock: '<circle cx="100" cy="100" r="66" fill="#0f172a"/><circle cx="100" cy="100" r="56" fill="#fff"/><path d="M100 52v8M100 140v8M52 100h8M140 100h8" stroke="#64748b" stroke-width="5"/><path d="M100 100V68M100 100l24 14" stroke="#0f172a" stroke-width="7" stroke-linecap="round"/><path d="M100 100 78 130" stroke="#dc2626" stroke-width="3"/><circle cx="100" cy="100" r="5" fill="#dc2626"/>',
  mug: '<path d="M134 82h14a22 22 0 0 1 0 44h-14" fill="none" stroke="#0f766e" stroke-width="11"/><path d="M52 62h84v72a22 22 0 0 1-22 22H74a22 22 0 0 1-22-22z" fill="#0d9488"/><path d="M52 62h16v90a22 22 0 0 1-16-18z" fill="#14b8a6"/><ellipse cx="94" cy="62" rx="42" ry="9" fill="#115e59"/>',
  bottle: '<rect x="82" y="34" width="36" height="22" rx="5" fill="#1e293b"/><path d="M80 58h40c0 14 14 16 14 32v62a14 14 0 0 1-14 14H80a14 14 0 0 1-14-14V90c0-16 14-18 14-32z" fill="#1d4ed8"/><path d="M80 98v50" stroke="#93c5fd" stroke-width="6" stroke-linecap="round"/>',
  pan: '<rect x="118" y="84" width="72" height="16" rx="8" fill="#92400e"/><circle cx="180" cy="92" r="3" fill="#fef3c7"/><circle cx="78" cy="100" r="62" fill="#334155"/><circle cx="78" cy="100" r="51" fill="#1e293b"/><path d="M44 82a40 40 0 0 1 28-22" fill="none" stroke="#64748b" stroke-width="5" stroke-linecap="round"/>',
  jars: '<rect x="96" y="66" width="70" height="98" rx="12" fill="#bae6fd"/><rect x="96" y="104" width="70" height="60" rx="12" fill="#b45309"/><rect x="92" y="54" width="78" height="17" rx="6" fill="#d6a56a"/><rect x="32" y="94" width="60" height="70" rx="11" fill="#e0f2fe"/><rect x="32" y="122" width="60" height="42" rx="11" fill="#65a30d"/><rect x="28" y="83" width="68" height="15" rx="6" fill="#c08a4a"/><path d="M106 80v70M42 106v48" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>',
  backpack: '<path d="M78 52a22 22 0 0 1 44 0" fill="none" stroke="#334155" stroke-width="7"/><rect x="50" y="48" width="100" height="116" rx="28" fill="#475569"/><rect x="62" y="104" width="76" height="48" rx="10" fill="#64748b"/><path d="M62 120h76M66 84h68" stroke="#1e293b" stroke-width="4"/>',
  tote: '<path d="M74 80V60a26 26 0 0 1 52 0v20" fill="none" stroke="#a16207" stroke-width="7"/><path d="M48 76h104l8 92H40z" fill="#fde68a"/><path d="M48 76h16l-6 92H40z" fill="#fcd34d"/><circle cx="102" cy="124" r="20" fill="#0f766e"/><path d="M93 124a9 9 0 0 1 18 0" fill="none" stroke="#fde68a" stroke-width="4"/>',
  duffel: '<path d="M70 80c0-44 60-44 60 0" fill="none" stroke="#7c2d12" stroke-width="8"/><rect x="22" y="76" width="156" height="78" rx="34" fill="#1e40af"/><path d="M62 76v78M138 76v78" stroke="#7c2d12" stroke-width="9"/><path d="M72 90h56" stroke="#93c5fd" stroke-width="4" stroke-linecap="round"/><rect x="80" y="108" width="40" height="28" rx="6" fill="#1e3a8a"/>',
  sleeve: '<rect x="30" y="52" width="140" height="100" rx="12" fill="#6b7280"/><path d="M30 64a12 12 0 0 1 12-12h116a12 12 0 0 1 12 12v18L100 112 30 82z" fill="#4b5563"/><circle cx="100" cy="108" r="7" fill="#f59e0b"/><path d="M42 142h116" stroke="#9ca3af" stroke-width="3" stroke-dasharray="6 5"/>',
  tee: '<path d="M72 40 32 62l14 34 16-7v75h76V89l16 7 14-34-40-22c-6 16-50 16-56 0z" fill="#e11d48"/><path d="M72 40c6 16 50 16 56 0l-7-3c-7 10-35 10-42 0z" fill="#9f1239"/><path d="M62 89v75h14V74z" fill="#be123c"/>',
  hoodie: '<path d="M70 48 34 68l-6 84h24l8-48v62h80v-62l8 48h24l-6-84-36-20z" fill="#334155"/><path d="M70 50c0-26 60-26 60 0-4 26-56 26-60 0z" fill="#1e293b"/><path d="M80 52c0-14 40-14 40 0-4 14-36 14-40 0z" fill="#64748b"/><path d="M90 66v26M110 66v26" stroke="#e2e8f0" stroke-width="3" stroke-linecap="round"/><path d="M74 122h52l8 28H66z" fill="#475569"/>',
  cap: '<path d="M46 118a52 52 0 0 1 104 0z" fill="#15803d"/><path d="M98 66c-16 12-20 30-20 52H46a52 52 0 0 1 52-52z" fill="#166534"/><path d="M112 116c30 0 62 4 70 18-20 6-60 0-80-6z" fill="#14532d"/><circle cx="98" cy="66" r="5" fill="#14532d"/>',
  socks: '<path d="M104 36h38v72c0 12-6 18-14 24l-28 24c-18 14-38-8-22-24l26-24z" fill="#fb923c"/><path d="M58 30h38v72c0 12-6 18-14 24l-28 24c-18 14-38-8-22-24l26-24z" fill="#f97316"/><path d="M58 30h38v14H58zM104 36h38v14h-38z" fill="#7c2d12"/><path d="M58 60h38M58 72h38" stroke="#fff7ed" stroke-width="5"/>',
  cartons: '<path d="M100 40 168 70v68l-68 32-68-32V70z" fill="#d6a56a"/><path d="M100 102v68l68-32V70z" fill="#b7834a"/><path d="M100 40 168 70l-68 32L32 70z" fill="#e8c08c"/><path d="m66 55 68 32v20l-14 6V94L52 61z" fill="#f5deb8"/>',
  mailers: '<rect x="58" y="34" width="100" height="128" rx="5" fill="#94a3b8"/><rect x="42" y="44" width="100" height="128" rx="5" fill="#0f172a"/><path d="M42 49a5 5 0 0 1 5-5h90a5 5 0 0 1 5 5v18H42z" fill="#334155"/><rect x="58" y="92" width="68" height="44" rx="3" fill="#fff"/><path d="M66 104h34M66 113h48M66 122h26" stroke="#64748b" stroke-width="4"/>',
  tape: '<circle cx="90" cy="96" r="58" fill="#c08a4a"/><circle cx="90" cy="96" r="50" fill="#d6a56a"/><circle cx="90" cy="96" r="32" fill="#8a5a2b"/><circle cx="90" cy="96" r="26" fill="#fff"/><path d="M90 154h78l6-6-4-6 4-6H132c-8 10-24 18-42 18z" fill="#c08a4a"/>',
  scale: '<rect x="34" y="112" width="132" height="42" rx="10" fill="#cbd5e1"/><rect x="26" y="98" width="148" height="16" rx="8" fill="#64748b"/><rect x="74" y="124" width="52" height="19" rx="4" fill="#0f172a"/><path d="M84 134h32" stroke="#e2e8f0" stroke-width="5" stroke-dasharray="6 4"/>'
};
const svgUrl = (inner, box) => "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + (box || "0 0 200 200") + '">' + inner + "</svg>");
const at = (x, y, s, inner) => '<g transform="translate(' + x + " " + y + ") scale(" + s + ')">' + inner + "</g>";
/* The gallery: whole product, close-up, a filled case, and a sealed carton. */
function views(p) {
  if (p.images && p.images.length) return p.images.map((im, i) => ({ url: im.url, label: "Photo " + (i + 1) }));
  const a = ART[p.art] || ART.cartons;
  const open = '<path d="M18 104h164v62H18z" fill="#b7834a"/><path d="M8 88h184l-10 18H18z" fill="#e8c08c"/><path d="M60 128h80v16H60z" fill="#f5deb8"/>';
  return [
    { url: svgUrl(a), label: "Front" },
    { url: svgUrl(a, "22 72 92 92"), label: "Close-up" },
    { url: svgUrl(at(12, 18, 0.42, a) + at(58, 14, 0.42, a) + at(104, 18, 0.42, a) + at(34, 30, 0.42, a) + at(82, 32, 0.42, a) + open), label: "Open case" },
    { url: svgUrl(ART.cartons + at(48, 98, 0.24, a)), label: "Sealed carton" }
  ];
}
const photo = p => views(p)[0].url;

/* ---------- Catalog ---------- */
const CATS = [
  { id: "Electronics", icon: "headphones", art: "speaker" }, { id: "Home & Office", icon: "lamp", art: "chair" },
  { id: "Kitchen", icon: "utensils", art: "jars" }, { id: "Bags", icon: "backpack", art: "duffel" },
  { id: "Apparel", icon: "shirt", art: "tee" }, { id: "Packaging", icon: "box", art: "cartons" }
];
const ME = "amara"; // the sub-admin the Sub-Admin dashboard is signed in as
const P = (id, art, title, cat, seller, price, tiers, stock, rating, reviews, more) =>
  Object.assign({ id, art, title, cat, seller, price, moq: tiers.length ? tiers[0][0] : null, tiers: tiers.map(t => ({ min: t[0], price: t[1] })), stock, rating, reviews }, more);
const PRODUCTS = [
  P("headphones", "headphones", "Wireless over-ear headphones, 40-hour battery", "Electronics", "amara", 89, [[20, 61], [100, 54], [500, 48.5]], 640, 4.6, 2184, { compareAt: 129, badge: "Flash Sale", desc: "Closed-back Bluetooth headphones with a folding headband and replaceable ear pads. They charge over USB-C and also work by cable.", specs: [["Weight", "254 g"], ["Battery", "40 hours"], ["Case pack", "20 units"]] }),
  P("mug", "mug", "Stoneware mug, 350 ml, set of 4", "Kitchen", "priya", 28, [[48, 14.5], [192, 12.9], [576, 11.2]], 2300, 4.8, 5402, { badge: "Top Seller", desc: "Glazed stoneware that goes in the dishwasher and microwave. Each set ships in a divided box that is ready for the shelf.", specs: [["Capacity", "350 ml"], ["Material", "Stoneware"], ["Case pack", "12 sets"]] }),
  P("cartons", "cartons", "Double-wall shipping cartons, 40 × 30 × 30 cm, pack of 10", "Packaging", "jonas", 24, [[30, 15.8], [150, 13.4], [600, 11.9]], 4100, 4.7, 1290, { desc: "Double-wall corrugated cartons rated for 25 kg. They arrive flat and fold without tools.", specs: [["Load", "25 kg"], ["Wall", "Double, 7 mm"], ["Case pack", "10 packs"]] }),
  P("tee", "tee", "Heavy cotton T-shirt, unisex", "Apparel", "priya", 19, [[50, 8.9], [250, 7.4], [1000, 6.2]], 5200, 4.4, 3120, { compareAt: 26, badge: "Flash Sale", desc: "A 200 gsm ring-spun cotton T-shirt with a ribbed collar. Blank and ready for screen print.", specs: [["Fabric", "200 gsm cotton"], ["Sizes", "XS to 3XL"], ["Case pack", "50 pieces"]] }),
  P("bottle", "bottle", "Insulated steel bottle, 750 ml", "Kitchen", "priya", 24, [[40, 13.2], [200, 11.6], [800, 10.1]], 1850, 4.4, 961, { desc: "Double-wall steel keeps drinks cold for a day. The flat side leaves room for a printed or engraved logo.", specs: [["Capacity", "750 ml"], ["Material", "18/8 steel"], ["Case pack", "20 units"]] }),
  P("powerbank", "powerbank", "Slim power bank, 10,000 mAh", "Electronics", "amara", 34, [[25, 21.5], [100, 18.9], [500, 16.4]], 910, 4.3, 742, { compareAt: 45, badge: "Flash Sale", desc: "A pocket-size battery with one USB-C and one USB-A port. It charges two phones at once.", specs: [["Capacity", "10,000 mAh"], ["Ports", "USB-C, USB-A"], ["Case pack", "25 units"]] }),
  P("chair", "chair", "Mesh-back task chair with adjustable arms", "Home & Office", "jonas", 179, [[10, 128], [40, 114], [120, 102]], 260, 4.5, 418, { desc: "A task chair with height, tilt and arm adjustment. It arrives flat-packed and takes about 15 minutes to build.", specs: [["Load", "120 kg"], ["Seat height", "44 to 54 cm"], ["Case pack", "1 unit"]] }),
  P("backpack", "backpack", "Water-resistant commuter backpack, 22 L", "Bags", "amara", 64.99, [[20, 41], [100, 36.5], [300, 32]], 12, 3.9, 88, { desc: "A structured 22-litre pack with a padded laptop pocket and a luggage strap.", specs: [["Volume", "22 L"], ["Laptop", "Up to 15 in"], ["Case pack", "10 units"]] }),
  P("lamp", "lamp", "Adjustable desk lamp", "Home & Office", "jonas", 42.5, [[24, 27.9], [96, 24.5], [300, 21.8]], 18, 4.3, 317, { desc: "A jointed desk lamp with a weighted base and a warm LED bulb.", specs: [["Height", "52 cm"], ["Bulb", "E27 LED, included"], ["Case pack", "6 units"]] }),
  P("tote", "tote", "Printed cotton tote bag", "Bags", "amara", 14, [[100, 4.8], [500, 3.9], [2000, 3.1]], 8800, 4.6, 1510, { badge: "Top Seller", desc: "A 340 gsm cotton tote with long handles. Order blank, or ask for a quote with your own print.", specs: [["Fabric", "340 gsm cotton"], ["Size", "38 × 42 cm"], ["Case pack", "100 pieces"]] }),
  P("speaker", "speaker", "Portable Bluetooth speaker, splashproof", "Electronics", "amara", 59, [[20, 38.5], [100, 34], [400, 30.5]], 480, 4.5, 1033, { desc: "A palm-size speaker with 12 hours of playback. Two can pair for stereo.", specs: [["Battery", "12 hours"], ["Rating", "IPX5"], ["Case pack", "20 units"]] }),
  P("tape", "tape", "Clear packing tape, 48 mm × 66 m, 6 rolls", "Packaging", "jonas", 15, [[36, 8.4], [180, 7.1], [720, 6.3]], 3900, 4.5, 690, { desc: "Low-noise acrylic tape that holds in cold storage. Fits standard hand dispensers.", specs: [["Roll", "48 mm × 66 m"], ["Adhesive", "Acrylic"], ["Case pack", "6 sets"]] }),
  P("hoodie", "hoodie", "Brushed fleece hoodie, unisex", "Apparel", "priya", 46, [[30, 24], [150, 20.5], [600, 17.8]], 1400, 4.7, 870, { desc: "A midweight pullover hoodie with a brushed inside and a front pocket.", specs: [["Fabric", "320 gsm fleece"], ["Sizes", "XS to 3XL"], ["Case pack", "30 pieces"]] }),
  P("jars", "jars", "Glass storage jars with acacia lids, set of 2", "Kitchen", "priya", 32, [[24, 18.6], [120, 16.2], [480, 14.4]], 760, 4.6, 540, { compareAt: 40, badge: "Flash Sale", desc: "Airtight borosilicate jars with wooden lids. They stack, and the glass is oven safe.", specs: [["Volume", "700 ml and 1.2 L"], ["Material", "Borosilicate glass"], ["Case pack", "12 sets"]] }),
  P("scale", "scale", "Digital parcel scale, 30 kg capacity", "Packaging", "jonas", 49, [[12, 35], [60, 31], [200, 27.5]], 330, 4.2, 204, { desc: "A flat parcel scale with a pull-out display, so large boxes do not hide the reading.", specs: [["Capacity", "30 kg"], ["Accuracy", "5 g"], ["Case pack", "4 units"]] }),
  P("charger", "charger", "65 W USB-C wall charger", "Electronics", "amara", 39, [[50, 22.8], [250, 19.9], [1000, 17.5]], 0, 4.4, 611, { desc: "One charger for a laptop and a phone, small enough to leave the next socket free.", specs: [["Output", "65 W"], ["Plug", "EU, UK or US"], ["Case pack", "50 units"]] }),
  P("notebook", "notebook", "Lined notebooks, A5, set of 3", "Home & Office", "jonas", 16, [[60, 7.9], [300, 6.6], [1200, 5.7]], 2700, 4.7, 1388, { desc: "Three stitched notebooks with 96 pages each. The 100 gsm paper takes fountain pen.", specs: [["Size", "A5"], ["Paper", "100 gsm"], ["Case pack", "20 sets"]] }),
  P("duffel", "duffel", "Weekend duffel, 40 L", "Bags", "amara", 78, [[15, 52], [60, 46.5], [240, 41]], 190, 4.5, 266, { desc: "A canvas duffel that fits most cabin limits, with a separate shoe pocket.", specs: [["Volume", "40 L"], ["Material", "Waxed canvas"], ["Case pack", "5 units"]] }),
  P("pan", "pan", "Carbon steel frying pan, 28 cm", "Kitchen", "priya", 54, [[16, 36], [80, 32], [320, 28.5]], 410, 4.6, 723, { desc: "A pre-seasoned pan that works on gas, electric and induction.", specs: [["Diameter", "28 cm"], ["Thickness", "2.5 mm"], ["Case pack", "4 units"]] }),
  P("cap", "cap", "Six-panel cotton cap", "Apparel", "priya", 17, [[72, 7.6], [288, 6.4], [1008, 5.5]], 3100, 4.1, 455, { desc: "A low-profile cap with a metal buckle. The front panel is stiffened for embroidery.", specs: [["Fabric", "Cotton twill"], ["Size", "Adjustable"], ["Case pack", "72 pieces"]] }),
  P("mailers", "mailers", "Recycled mailer bags, 30 × 40 cm, pack of 50", "Packaging", "jonas", 13, [[40, 7.8], [200, 6.5], [1000, 5.4]], 6400, 4.6, 980, { desc: "Opaque mailers with a second adhesive strip, so buyers can reuse them for returns.", specs: [["Size", "30 × 40 cm"], ["Material", "80% recycled LDPE"], ["Case pack", "10 packs"]] }),
  P("clock", "clock", "Silent wall clock, 30 cm", "Home & Office", "jonas", 36, [[20, 22], [100, 19.2], [400, 16.9]], 540, 4.3, 376, { desc: "A sweeping movement with no tick, behind a glass front.", specs: [["Diameter", "30 cm"], ["Battery", "1 AA"], ["Case pack", "10 units"]] }),
  P("sleeve", "sleeve", "Wool-felt laptop sleeve, 14 in", "Bags", "amara", 38, [[25, 23.4], [125, 20.6], [500, 18.2]], 720, 4.4, 198, { desc: "A felt sleeve with a magnetic flap that protects without adding bulk.", specs: [["Fits", "Up to 14 in"], ["Material", "Wool felt"], ["Case pack", "25 units"]] }),
  P("socks", "socks", "Striped crew socks, 5 pairs", "Apparel", "priya", 22, [[60, 10.8], [300, 9.1], [1200, 7.9]], 2200, 0, 0, { desc: "Combed cotton socks with a cushioned heel. Each pack carries a hang tag for retail.", specs: [["Fabric", "78% cotton"], ["Sizes", "36 to 46"], ["Case pack", "20 packs"]] })
];

const ADMINS = [
  { id: "amara", name: "Amara Osei", store: "Northline Goods", email: "amara@northline.example", status: "Active", joined: "2026-02-11" },
  { id: "priya", name: "Priya Nair", store: "Kiln & Loom", email: "priya@kilnloom.example", status: "Active", joined: "2026-03-04" },
  { id: "jonas", name: "Jonas Weber", store: "Harbor Supply", email: "jonas@harbor.example", status: "Active", joined: "2026-03-19" },
  { id: "luis", name: "Luis Ortega", store: "Trailhead Outfitters", email: "luis@trailhead.example", status: "Pending", joined: "2026-12-18" },
  { id: "dana", name: "Dana Kim", store: "Fold Paper Co.", email: "dana@foldpaper.example", status: "Suspended", joined: "2026-06-27" }
];
const TXNS = [
  ["MK-20418", "2026-12-27", "Brightside Cafés", "Wholesale", 2784, "Paid"], ["MK-20417", "2026-12-27", "T. Moreau", "Retail", 89, "Paid"],
  ["MK-20416", "2026-12-26", "Oakline Interiors", "Wholesale", 5120, "Pending"], ["MK-20415", "2026-12-26", "S. Whitfield", "Retail", 64, "Paid"],
  ["MK-20414", "2026-12-26", "Parcel & Post", "Wholesale", 2010, "Paid"], ["MK-20413", "2026-12-25", "R. Haddad", "Retail", 118, "Paid"],
  ["MK-20412", "2026-12-24", "Union Print Shop", "Wholesale", 1850, "Pending"], ["MK-20411", "2026-12-24", "L. Fischer", "Retail", 34, "Paid"]
].map(t => ({ id: t[0], date: t[1], buyer: t[2], type: t[3], amount: t[4], status: t[5] }));
const PAYOUTS = [
  { id: "PO-0612", store: "Northline Goods", period: "14 to 20 Dec", gross: 18240, status: "Pending" },
  { id: "PO-0611", store: "Kiln & Loom", period: "14 to 20 Dec", gross: 22615, status: "Pending" },
  { id: "PO-0610", store: "Harbor Supply", period: "14 to 20 Dec", gross: 15980, status: "Pending" },
  { id: "PO-0609", store: "Northline Goods", period: "7 to 13 Dec", gross: 16705, fee: 10, status: "Paid" },
  { id: "PO-0608", store: "Kiln & Loom", period: "7 to 13 Dec", gross: 20130, fee: 10, status: "Paid" },
  { id: "PO-0607", store: "Harbor Supply", period: "7 to 13 Dec", gross: 14490, fee: 10, status: "Paid" }
];
/* [retail revenue, wholesale revenue, refunds and discounts, orders] a month, Jan 2025 to Dec 2026 */
const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const REVENUE = [
  [18200, 9400, 1650, 402], [17600, 10100, 1580, 396], [19800, 12600, 1900, 441], [20400, 13900, 2010, 458], [21900, 15200, 2240, 487], [21100, 17800, 2300, 476],
  [22800, 18600, 2480, 509], [23600, 20900, 2610, 531], [24900, 24100, 2890, 562], [26800, 27300, 3180, 604], [38400, 31200, 4900, 861], [42100, 29800, 5300, 934],
  [28400, 30600, 3390, 655], [27100, 32900, 3320, 631], [30200, 37400, 3780, 698], [31600, 39800, 4010, 727], [33100, 44200, 4350, 762], [32400, 47900, 4480, 751],
  [34700, 49600, 4720, 799], [35900, 54300, 5060, 828], [37200, 61800, 5540, 861], [40100, 66900, 6020, 925], [56300, 72400, 8870, 1284], [61800, 68200, 9150, 1391]
].map((r, i) => ({ label: MONTHS[i % 12], year: 2025 + Math.floor(i / 12), retail: r[0], wholesale: r[1], less: r[2], orders: r[3] }));

const SETTINGS = { name: "Marketplace", support: "support@marketplace.example", commission: 10, access: "everyone", quotes: true, freeOver: 150, payoutDay: "Monday" };

/* ---------- Rules ---------- */
const money = v => Marketplace.formatMoney(v);
const num = v => Number(v).toLocaleString("en-US");
const cents = v => Math.round(v * 100) / 100;
const units = n => num(n) + (n === 1 ? " unit" : " units");
/* Low Stock means there is not enough left for one wholesale order. */
const stockStatus = p => p.stock <= 0 ? "Out of Stock" : p.stock < (p.moq || 10) ? "Low Stock" : "In Stock";
/* Quantity alone decides the price. The Retail/Wholesale switch only changes what is shown first. */
function priceFor(p, qty, tiers) {
  let tier = null;
  tiers.forEach(t => { if (qty >= t.min) tier = t; });
  const unit = tier ? tier.price : p.price;
  return { unit, tier, total: cents(unit * qty) };
}
/* Points out the next price break. "cheaper" is when more units cost less money than the quantity chosen. */
function nudge(p, qty, tiers) {
  const next = tiers.find(t => t.min > qty);
  if (!next || next.min > p.stock || qty < 1) return null;
  const now = priceFor(p, qty, tiers).total, then = cents(next.min * next.price);
  if (then <= now) return { to: next.min, cheaper: true, text: units(next.min) + " cost " + money(then) + ", less than your " + num(qty) + " at " + money(now) + "." };
  if (qty >= next.min * 0.5) return { to: next.min, text: "Add " + num(next.min - qty) + " more to pay " + money(next.price) + " each." };
  return null;
}
/* Returns what is wrong with a price ladder, or null. */
function tierProblem(price, moq, tiers) {
  for (let i = 0; i < tiers.length; i++) {
    const t = tiers[i], prev = tiers[i - 1];
    if (!(t.min >= 2) || t.min % 1) return { row: i, text: i ? "Enter a whole quantity." : "Set a minimum order of 2 units or more." };
    if (!(t.price > 0)) return { row: i, text: "Enter a unit price above $0." };
    if (prev && t.min <= prev.min) return { row: i, text: "Start this tier above " + num(prev.min) + " units." };
    if (t.price >= (prev ? prev.price : price)) return { row: i, text: "Set a unit price below " + money(prev ? prev.price : price) + (prev ? ", the tier before it." : ", the retail price.") };
  }
  return null;
}
const STANDARD = 9, EXPRESS = 24, FREIGHT = 120;
