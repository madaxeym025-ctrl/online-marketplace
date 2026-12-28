/* Shared pieces: state, icons, header, footer, product card, quantity stepper, quote dialog. */
const html = htm.bind(React.createElement);
const { useState, useEffect, useRef, useContext, createContext } = React;
const { Button, Badge, StarRating, FilterPill, FilterSidebar, DataTable, KpiCard, TextField, SelectField, ImageDropzone, ConfirmModal } = Marketplace;

const Ico = ({ name, size }) => html`<svg className="mk-icon" style=${size ? { width: size, height: size } : null} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: ICON_PATHS[name] || "" }} />`;

/* ---------- State, kept in this browser only ---------- */
const KEY = "marketplace-preview-1";
const fresh = () => ({ mode: "retail", view: "unit", products: PRODUCTS, admins: ADMINS, txns: TXNS, payouts: PAYOUTS, settings: SETTINGS, restocks: RESTOCKS, msgs: MESSAGES, order: null,
  cart: [{ id: "headphones", qty: 1 }, { id: "tee", qty: 30 }, { id: "mug", qty: 48 }] });
function load() {
  try { return Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { return fresh(); }
}
const NO_FILTER = { f: {}, q: "", sort: "featured", page: 1 };
const Ctx = createContext(null);
const useApp = () => useContext(Ctx);

/* What a shopper can see: products of active sellers, and wholesale tiers when the platform allows it. */
const forSale = S => S.products.filter(p => (S.admins.find(a => a.id === p.seller) || {}).status === "Active");
const canBulk = S => S.settings.access === "everyone";
const tiersOf = (S, p) => canBulk(S) ? p.tiers : [];
const sellerOf = (S, p) => (S.admins.find(a => a.id === p.seller) || {}).store || "";
function cartLines(S) {
  const live = forSale(S);
  return S.cart.map(c => {
    const p = live.find(x => x.id === c.id);
    return p && Object.assign({ p, qty: c.qty, short: c.qty > p.stock, nudge: nudge(p, c.qty, tiersOf(S, p)) }, priceFor(p, c.qty, tiersOf(S, p)));
  }).filter(Boolean);
}
function totals(S, lines, speed) {
  const sum = l => cents(l.reduce((a, x) => a + x.total, 0));
  const retail = sum(lines.filter(l => !l.tier)), bulk = sum(lines.filter(l => l.tier));
  const saved = cents(lines.filter(l => l.tier).reduce((a, l) => a + (l.p.price - l.unit) * l.qty, 0));
  const parcel = !retail ? 0 : speed === "express" ? EXPRESS : retail >= S.settings.freeOver ? 0 : STANDARD;
  const freight = bulk ? FREIGHT : 0;
  return { retail, bulk, saved, parcel, freight, sub: cents(retail + bulk), total: cents(retail + bulk + parcel + freight) };
}

/* ---------- Small controls ---------- */
function Segmented({ label, options, value, onChange, small, full }) {
  return html`<div className=${"seg" + (small ? " seg--sm" : "") + (full ? " seg--full" : "")} role="group" aria-label=${label}>
    ${options.map(o => html`<button type="button" key=${o[0]} aria-pressed=${value === o[0]} onClick=${() => onChange(o[0])}>${o[1]}</button>`)}
  </div>`;
}
const VIEWS = [["unit", "Unit price"], ["bulk", "Bulk total"]];

/* Typing is free. The value is checked when the box loses focus. */
function Stepper({ value, onChange, min = 1, max, step = 1, name }) {
  const [draft, setDraft] = useState(null);
  const commit = () => { if (draft !== null && draft !== "") onChange(Math.max(1, Math.floor(Number(draft)) || 1)); setDraft(null); };
  return html`<div className="step" role="group" aria-label=${"Quantity of " + name}>
    <button type="button" aria-label="Decrease quantity" disabled=${value <= min} onClick=${() => onChange(Math.max(min, value - step))}><${Ico} name="minus" /></button>
    <input className="mk-num" type="text" inputMode="numeric" aria-label=${"Quantity of " + name} value=${draft === null ? value : draft}
      onChange=${e => setDraft(e.target.value.replace(/\D/g, ""))} onBlur=${commit} onKeyDown=${e => { if (e.key === "Enter") commit(); }} />
    <button type="button" aria-label="Increase quantity" disabled=${max !== undefined && value >= max} onClick=${() => onChange(max === undefined ? value + step : Math.min(max, value + step))}><${Ico} name="plus" /></button>
  </div>`;
}

/* ---------- Product card: the design system's card plus minimum order and the unit/bulk switch ---------- */
function Card({ p, comfortable, still }) {
  const { S, add, quote, go } = useApp();
  const [own, setOwn] = useState(null);
  useEffect(() => setOwn(null), [S.view]);
  const tiers = tiersOf(S, p), first = tiers[0], last = tiers[tiers.length - 1];
  const view = first ? own || S.view : "unit", whole = S.mode === "wholesale" && first;
  const status = stockStatus(p), qty = first && (whole || view === "bulk") ? first.min : 1;
  let price, sub;
  if (view === "bulk") { price = money(first.min * first.price); sub = units(first.min) + " at " + money(first.price) + " each"; }
  else if (whole) { price = html`${money(first.price)}<small>each</small>`; sub = "Down to " + money(last.price) + " from " + num(last.min) + " units"; }
  else {
    const sale = p.compareAt > p.price;
    price = html`${sale && html`<span className="mk-sr">Now</span>`}${money(p.price)}${sale && html`<s><span className="mk-sr">Was </span>${money(p.compareAt)}</s>`}`;
    sub = first ? money(first.price) + " each from " + num(first.min) + " units" : "Sold by the unit";
  }
  const title = still ? p.title || "Product title" : html`<a href=${"#product-" + p.id}>${p.title}</a>`;
  return html`<article className=${"mk-product" + (comfortable ? " mk-product--comfortable" : "")}>
    <div className="mk-product__media"><img src=${photo(p)} alt="" loading="lazy" />${p.badge && html`<${Badge} status=${p.badge} />`}</div>
    <div className="mk-product__body">
      <span className="mk-product__cat">${p.cat}</span>
      <h3 className="mk-product__title" title=${p.title}>${title}</h3>
      <${StarRating} value=${p.rating} count=${p.reviews} />
      ${first && html`<${Segmented} small full label=${"Price shown for " + p.title} options=${VIEWS} value=${view} onChange=${setOwn} />`}
      <div className="card-price mk-num"><div className="mk-product__price">${price}</div><div className="card-sub">${sub}</div></div>
      <div className="card-tags"><${Badge} status=${status} />${first && html`<${Badge}>MOQ ${num(first.min)}<//>`}</div>
      <div className="card-act"><${Button} size="sm" variant="secondary" disabled=${still} aria-label=${"View: " + p.title} onClick=${() => go("product-" + p.id)}>View<//>
      ${p.stock <= 0 ? html`<${Button} size="sm" disabled>Out of Stock<//>`
        : p.stock < qty ? html`<${Button} size="sm" variant="secondary" disabled=${still || !S.settings.quotes} aria-label=${"Request Quote: " + p.title} onClick=${() => quote(p, qty)}>${S.settings.quotes ? "Request Quote" : "Not enough stock"}<//>`
        : html`<${Button} size="sm" disabled=${still} aria-label=${(qty > 1 ? "Add " + num(qty) : "Add") + " to Cart: " + p.title} onClick=${() => add(p, qty)}>${qty > 1 ? "Add " + num(qty) + " to Cart" : "Add to Cart"}<//>`}</div>
    </div>
  </article>`;
}

/* ---------- Header ---------- */
function ModeSwitch({ full }) {
  const { S, up, toast } = useApp();
  return html`<${Segmented} full=${full} label="Shop as" options=${[["retail", "Retail"], ["wholesale", "Wholesale"]]} value=${canBulk(S) ? S.mode : "retail"}
    onChange=${m => m === "wholesale" && !canBulk(S) ? toast("Wholesale prices need an approved business account.") : up({ mode: m })} />`;
}
function Search() {
  const { shop, shopAt, sel } = useApp();
  const [q, setQ] = useState(sel.q);
  const cat = (sel.f.category || []).length === 1 ? sel.f.category[0] : "";
  const [c, setC] = useState(cat);
  useEffect(() => { setQ(sel.q); setC(cat); }, [sel.q, cat]);
  return html`<form className="search" role="search" onSubmit=${e => { e.preventDefault(); shop({ q: q.trim(), f: c ? { category: [c] } : {} }); }}>
    <div className="search__cat"><select id="search-category" aria-label="Search in category" value=${c} onChange=${e => setC(e.target.value)}>
      <option value="">All</option>${CATS.map(x => html`<option key=${x.id}>${x.id}</option>`)}</select><${Ico} name="chevron-down" /></div>
    <input id="search-text" type="search" aria-label="Search products" placeholder="Search products" value=${q} onChange=${e => setQ(e.target.value)} />
    <button type="submit" aria-label="Search"><${Ico} name="search" size=${20} /></button>
  </form>`;
}
function Header() {
  const { S, shop, sel, route, toast } = useApp();
  const [open, setOpen] = useState(false);
  const count = cartLines(S).length, on = route[0] === "products" && (sel.f.category || []).length === 1 && sel.f.category[0];
  useEffect(() => setOpen(false), [route.join(), sel]);
  const cats = html`${CATS.map(c => html`<button type="button" key=${c.id} aria-current=${on === c.id ? "true" : undefined} onClick=${() => shop({ f: { category: [c.id] } })}>${c.id}</button>`)}`;
  return html`<header className="head">
    <div className="head__mode"><span>Shop as</span><${ModeSwitch} /></div>
    <div className="wrap head__main">
      <button type="button" className="hbtn head__menu" aria-label="Menu" aria-expanded=${open} onClick=${() => setOpen(!open)}><${Ico} name=${open ? "x" : "menu"} size=${22} /></button>
      <a className="logo" href="#home">${S.settings.name}</a>
      <div className="head__search"><${Search} /></div>
      <div className="head__switch"><${ModeSwitch} /></div>
      <button type="button" className="hbtn" onClick=${() => toast("Sign-in is not part of this preview.")}><${Ico} name="user" size=${22} /><span>Account</span></button>
      <a className="hbtn" href="#cart" aria-label=${"Cart, " + count + (count === 1 ? " item" : " items")}><span className="cart-ico"><${Ico} name="shopping-cart" size=${22} />${count > 0 && html`<b className="mk-num">${count}</b>`}</span><span>Cart</span></a>
    </div>
    <nav className="subnav" aria-label="Categories"><div className="wrap">
      ${cats}<a className="subnav__end" href="#about" aria-current=${route[0] === "about" ? "true" : undefined}>About</a><a href="#contact" aria-current=${route[0] === "contact" ? "true" : undefined}>Contact</a>
    </div></nav>
    ${open && html`<nav className="drawer-nav" aria-label="Menu">${cats}<a href="#about">About</a><a href="#contact">Contact</a><a href="#cart">Cart</a></nav>`}
  </header>`;
}
function Footer() {
  const { S, shop } = useApp();
  return html`<footer className="foot"><div className="wrap">
    <div><a className="logo" href="#home">${S.settings.name}</a><p>Buy one at the retail price, or order by the case at wholesale.</p></div>
    <div><h3>Shop</h3>${CATS.map(c => html`<button type="button" key=${c.id} onClick=${() => shop({ f: { category: [c.id] } })}>${c.id}</button>`)}</div>
    <div><h3>Buying</h3><button type="button" onClick=${() => shop({ f: { deal: ["yes"] } })}>Flash Deals</button><button type="button" onClick=${() => shop({ sort: "save" })}>Bulk Lots</button><a href="#cart">Cart</a><a href="#contact">Common questions</a></div>
    <div><h3>Company</h3><a href="#about">About</a><a href="#contact">Contact</a><span>${S.settings.support}</span><span>555 0142</span></div>
  </div></footer>`;
}

/* ---------- Dialogs ---------- */
function QuoteDialog({ p, qty, onClose }) {
  const { toast, S } = useApp();
  const [v, setV] = useState({ qty: String(qty), target: "", email: "", note: "" }), [err, setErr] = useState({});
  const set = k => e => setV({ ...v, [k]: e.target.value });
  const send = () => {
    const e = {};
    if (!(Number(v.qty) >= 1)) e.qty = "Enter how many units you need.";
    if (!/^\S+@\S+\.\S+$/.test(v.email)) e.email = "Enter an email such as name@company.com.";
    setErr(e);
    if (!Object.keys(e).length) { onClose(); toast("Quote request ready. This preview does not send it."); }
  };
  return html`<${ConfirmModal} open tone="primary" title=${"Request a quote: " + p.title} confirmLabel="Request Quote" onConfirm=${send} onCancel=${onClose}>
    <div className="stack">
      <p>${sellerOf(S, p)} has ${units(p.stock)} in stock. A quote covers larger orders, custom print and delivery dates.</p>
      <div className="two"><${TextField} id="quote-qty" label="Quantity" inputMode="numeric" value=${v.qty} error=${err.qty} onChange=${set("qty")} />
      <${TextField} id="quote-target" label="Target unit price" optional prefix="$" inputMode="decimal" value=${v.target} onChange=${set("target")} /></div>
      <${TextField} id="quote-email" label="Business email" type="email" value=${v.email} error=${err.email} onChange=${set("email")} />
      <${TextField} id="quote-note" label="What do you need?" optional multiline value=${v.note} onChange=${set("note")} />
    </div>
  <//>`;
}
