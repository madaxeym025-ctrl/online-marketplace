/* Public pages: Home, Products, Product, Cart, Checkout, About and Contact. */

function HeroArt() {
  const { S } = useApp();
  const p = S.products.find(x => x.id === "mug") || PRODUCTS[1], t = tiersOf(S, p)[0];
  const box = (x, y) => at(x, y, 1, '<rect width="104" height="76" fill="#d6a56a"/><rect width="104" height="76" fill="none" stroke="#a8763f" stroke-width="2"/><path d="M42 0h20v24H42z" fill="#f5deb8"/>' + at(34, 28, 0.24, ART.mug) + '<path d="M10 62h18M10 68h12" stroke="#7c5224" stroke-width="2.5"/>');
  const art = '<path d="M0 330h640v110H0z" fill="#d97706"/><ellipse cx="446" cy="392" rx="190" ry="14" fill="#92400e" opacity=".35"/>'
    + '<path d="M286 372h320v10H286zM286 352h320v10H286z" fill="#92400e"/><path d="M292 362h30v10h-30zM432 362h30v10h-30zM570 362h30v10h-30z" fill="#78350f"/>'
    + [[290, 276], [394, 276], [498, 276], [290, 200], [394, 200], [498, 200], [342, 124], [446, 124]].map(b => box(b[0], b[1])).join("")
    + '<ellipse cx="136" cy="394" rx="96" ry="12" fill="#92400e" opacity=".35"/>' + at(-16, 176, 1.42, ART.mug);
  return html`<div className="hero__art">
    <svg viewBox="0 0 640 440" preserveAspectRatio="xMidYMax slice" role="img" aria-label="One mug beside a pallet of mug cartons" dangerouslySetInnerHTML=${{ __html: art }} />
    <a className="tag tag--one" href=${"#product-" + p.id}><span>1 set</span><b className="mk-num">${money(p.price)}</b></a>
    ${t && html`<a className="tag tag--many" href=${"#product-" + p.id}><span>${num(t.min)} sets</span><b className="mk-num">${money(t.price)} each</b></a>`}
  </div>`;
}
function Countdown() {
  const left = () => { const n = new Date(), e = new Date(n); e.setHours(24, 0, 0, 0); return Math.max(0, Math.floor((e - n) / 1000)); };
  const [s, setS] = useState(left);
  useEffect(() => { const t = setInterval(() => setS(left()), 1000); return () => clearInterval(t); }, []);
  const two = n => String(n).padStart(2, "0");
  return html`<span className="count mk-num" role="timer">Ends in ${two(Math.floor(s / 3600))}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}</span>`;
}
const TRUST = S => [["truck", "Free parcel delivery over " + money(S.settings.freeOver), "On retail items. Wholesale ships by freight."], ["layers", "Prices drop by quantity", "The cart moves you to the best tier by itself."],
  ["shield-check", "Pay by card, mobile money or bank", "Business buyers can add a purchase order."], ["file-text", "Quotes for large orders", "Ask the branch about print, dates and volume."]];

function Home() {
  const { S, up, shop, add, go } = useApp();
  const all = forSale(S), deals = all.filter(p => p.compareAt > p.price).slice(0, 4);
  const save = p => 1 - p.tiers[0].price / p.price;
  const lots = canBulk(S) ? all.filter(p => p.tiers.length && p.stock >= p.moq).sort((a, b) => save(b) - save(a)).slice(0, 4) : [];
  return html`<main>
    <section className="hero"><div className="hero__text"><h1 className="display-h1">Buy one, or buy the whole pallet</h1>
      <p>Every product has a retail price for a single unit and lower prices by quantity. One cart handles both.</p>
      <div className="row"><${Button} size="lg" onClick=${() => { up({ mode: "retail" }); shop({}); }}>Shop Retail<//><${Button} size="lg" variant="secondary" disabled=${!canBulk(S)} onClick=${() => { up({ mode: "wholesale" }); shop({}); }}>Shop Wholesale<//></div></div>
      <${HeroArt} /></section>
    <div className="wrap page page--roomy">
      <section><h2 className="section-h2">Shop by Category</h2><div className="cats">
        ${CATS.map(c => html`<button type="button" key=${c.id} className="cat" onClick=${() => shop({ f: { category: [c.id] } })}><img src=${svgUrl(ART[c.art])} alt="" /><b>${c.id}</b><span className="mk-num">${all.filter(p => p.cat === c.id).length} products</span></button>`)}
      </div></section>
      <section className="deals">
        <div><div className="sec-head"><h2 className="section-h2">Flash Deals</h2><${Countdown} /></div>
          <div className="deal-grid">${deals.map(p => html`<div key=${p.id} className="deal"><div className="deal__pic"><img src=${photo(p)} alt="" /><span className="off mk-num">${Math.round((1 - p.price / p.compareAt) * 100)}% off</span></div><a className="deal__t" href=${"#product-" + p.id}>${p.title}</a><span className="mk-num"><b>${money(p.price)}</b> <s>${money(p.compareAt)}</s></span>
            <div className="card-act"><${Button} size="sm" variant="secondary" aria-label=${"View: " + p.title} onClick=${() => go("product-" + p.id)}>View<//><${Button} size="sm" disabled=${p.stock < 1} aria-label=${"Add to Cart: " + p.title} onClick=${() => add(p, 1)}>${p.stock < 1 ? "Out of Stock" : "Add to Cart"}<//></div></div>`)}</div></div>
        <div><div className="sec-head"><h2 className="section-h2">Bulk Lots</h2><${Button} variant="ghost" size="sm" onClick=${() => { up({ mode: "wholesale" }); shop({ sort: "save" }); }}>See all<//></div>
          ${lots.length ? html`<ul className="lots">${lots.map(p => { const t = p.tiers[0]; return html`<li key=${p.id}><img src=${views(p)[2] ? views(p)[2].url : photo(p)} alt="" />
            <div><a href=${"#product-" + p.id}>${p.title}</a><span className="mk-num">Lot of ${num(t.min)}, ${money(t.price)} each, ${Math.round(save(p) * 100)}% below retail</span></div>
            <div className="lots__buy"><b className="mk-num">${money(t.min * t.price)}</b><div className="row"><${Button} size="sm" variant="secondary" aria-label=${"View: " + p.title} onClick=${() => go("product-" + p.id)}>View<//><${Button} size="sm" aria-label=${"Add lot of " + t.min + ": " + p.title} onClick=${() => add(p, t.min)}>Add ${num(t.min)} to Cart<//></div></div></li>`; })}</ul>`
            : html`<p className="panel">Wholesale lots are shown to approved business accounts.</p>`}</div>
      </section>
      <section><div className="sec-head"><h2 className="section-h2">Popular products</h2><${Button} variant="ghost" size="sm" onClick=${() => shop({})}>See all<//></div>
        <div className="grid grid--4">${all.slice(0, 8).map(p => html`<${Card} key=${p.id} p=${p} comfortable />`)}</div></section>
    </div>
    <section className="trust"><div className="wrap">${TRUST(S).map(t => html`<div key=${t[0]}><${Ico} name=${t[0]} size=${24} /><div><b>${t[1]}</b><span>${t[2]}</span></div></div>`)}</div></section>
  </main>`;
}

/* ---------- Products ---------- */
const MOQS = [["20", "Up to 20 units", 0, 20], ["50", "21 to 50 units", 21, 50], ["100", "Over 50 units", 51, Infinity]];
const SORTS = [["featured", "Featured"], ["low", "Price, low to high"], ["high", "Price, high to low"], ["rating", "Highest rated"], ["moq", "Lowest minimum order"], ["save", "Biggest bulk saving"]];
const PAGE = 12, TOP = 180;
function Products() {
  const { S, up, sel, setSel } = useApp();
  const [drawer, setDrawer] = useState(false), top = useRef(null);
  const all = forSale(S), bulk = canBulk(S), whole = bulk && S.mode === "wholesale";
  const shownPrice = p => whole && p.tiers.length ? p.tiers[0].price : p.price;
  const f = sel.f, q = sel.q.toLowerCase();
  const tests = {
    category: (p, v) => p.cat === v, stock: (p, v) => stockStatus(p) === v, deal: p => p.compareAt > p.price,
    moq: (p, v) => { const m = MOQS.find(x => x[0] === v); return p.moq >= m[2] && p.moq <= m[3]; }
  };
  const pass = (p, skip) => Object.keys(tests).every(k => k === skip || !(f[k] || []).length || f[k].some(v => tests[k](p, v)))
    && (!f.price || (shownPrice(p) >= f.price[0] && shownPrice(p) <= f.price[1])) && (!q || (p.title + " " + p.cat + " " + p.desc).toLowerCase().includes(q));
  const opt = (k, v, label) => ({ value: v, label: label || v, count: all.filter(p => pass(p, k) && tests[k](p, v)).length });
  const groups = [{ id: "category", label: "Category", options: CATS.map(c => opt("category", c.id)) }]
    .concat(bulk ? [{ id: "moq", label: "Minimum order (MOQ)", options: MOQS.map(m => opt("moq", m[0], m[1])) }] : [])
    .concat([{ id: "stock", label: "Availability", options: ["In Stock", "Low Stock", "Out of Stock"].map(s => opt("stock", s)) }, { id: "deal", label: "Offers", options: [opt("deal", "yes", "Flash Deals")] }]);
  const save = p => p.tiers.length ? 1 - p.tiers[0].price / p.price : 0;
  const by = { low: (a, b) => shownPrice(a) - shownPrice(b), high: (a, b) => shownPrice(b) - shownPrice(a), rating: (a, b) => b.rating - a.rating, moq: (a, b) => (a.moq || 1e9) - (b.moq || 1e9), save: (a, b) => save(b) - save(a) }[sel.sort];
  let list = all.filter(p => pass(p));
  if (by) list = list.slice().sort(by);
  const pages = Math.max(1, Math.ceil(list.length / PAGE)), page = Math.min(sel.page, pages), start = (page - 1) * PAGE;
  const setF = v => setSel({ ...sel, f: v, page: 1 });
  const turn = n => { setSel({ ...sel, page: n }); top.current.scrollIntoView(); };
  const active = [].concat(...groups.map(g => (f[g.id] || []).map(v => [g.id, v, g.options.find(o => o.value === v).label])));
  const side = html`<${FilterSidebar} groups=${groups} price=${{ min: 0, max: TOP, step: 1, label: whole ? "Wholesale unit price" : "Retail unit price" }} value=${f} onChange=${setF} />`;
  const one = (f.category || []).length === 1 ? f.category[0] : null;
  return html`<main className="wrap page" ref=${top}>
    <div className="crumbs"><a href="#home">Home</a><${Ico} name="chevron-right" /><span>${one || "All products"}</span></div>
    <div className="title-row"><h1 className="section-h2">${sel.q ? "Results for “" + sel.q + "”" : one || "All products"}</h1><span className="muted mk-num" role="status">${list.length} ${list.length === 1 ? "product" : "products"}</span></div>
    <div className="shop">
      <aside className="shop__side">${side}</aside>
      <div>
        <div className="tools">
          <div className="tools__filter"><${Button} variant="secondary" onClick=${() => setDrawer(true)}><${Ico} name="sliders-horizontal" />Filters${active.length ? " (" + active.length + ")" : ""}<//></div>
          ${bulk && html`<div className="tools__view"><span>Show prices as</span><${Segmented} label="Show prices as" options=${VIEWS} value=${S.view} onChange=${v => up({ view: v })} /></div>`}
          <div className="mk-control tools__sort"><span>Sort</span><select id="sort" aria-label="Sort products" value=${sel.sort} onChange=${e => setSel({ ...sel, sort: e.target.value, page: 1 })}>${SORTS.filter(s => bulk || !["moq", "save"].includes(s[0])).map(s => html`<option key=${s[0]} value=${s[0]}>${s[1]}</option>`)}</select><${Ico} name="chevron-down" /></div>
        </div>
        ${(active.length > 0 || sel.q) && html`<div className="row chips">${sel.q && html`<${FilterPill} label=${"Search: " + sel.q} active onChange=${() => setSel({ ...sel, q: "" })} />`}${active.map(a => html`<${FilterPill} key=${a[0] + a[1]} label=${a[2]} active onChange=${() => setF({ ...f, [a[0]]: f[a[0]].filter(x => x !== a[1]) })} />`)}</div>`}
        ${list.length ? html`<div className="grid">${list.slice(start, start + PAGE).map(p => html`<${Card} key=${p.id} p=${p} />`)}</div>`
          : html`<div className="empty"><b>No products match</b><span>Clear a filter or search for something else.</span><${Button} variant="secondary" onClick=${() => setSel(NO_FILTER)}>Clear all<//></div>`}
        ${pages > 1 && html`<nav className="pager" aria-label="Pages"><span className="muted mk-num">${start + 1} to ${Math.min(start + PAGE, list.length)} of ${list.length}</span>
          <div><${Button} variant="secondary" size="sm" disabled=${page === 1} onClick=${() => turn(page - 1)}>Previous<//>
          ${Array.from({ length: pages }, (_, i) => html`<button type="button" key=${i} className="pagebtn mk-num" aria-label=${"Page " + (i + 1)} aria-current=${page === i + 1 ? "page" : undefined} onClick=${() => turn(i + 1)}>${i + 1}</button>`)}
          <${Button} variant="secondary" size="sm" disabled=${page === pages} onClick=${() => turn(page + 1)}>Next<//></div></nav>`}
      </div>
    </div>
    ${drawer && html`<${Drawer} title="Filters" onClose=${() => setDrawer(false)} foot=${html`<${Button} fullWidth size="lg" onClick=${() => setDrawer(false)}>Show ${list.length} products<//>`}>${side}<//>`}
  </main>`;
}
function Drawer({ title, onClose, children, foot }) {
  const ref = useRef(null);
  useEffect(() => { ref.current.showModal(); }, []);
  return html`<dialog ref=${ref} className="sheet" aria-label=${title} onCancel=${e => { e.preventDefault(); onClose(); }} onClick=${e => { if (e.target === ref.current) onClose(); }}>
    <div className="sheet__in"><div className="sheet__head"><b>${title}</b><button type="button" className="mk-iconbtn" aria-label=${"Close " + title.toLowerCase()} onClick=${onClose}><${Ico} name="x" /></button></div><div className="sheet__body">${children}</div><div className="sheet__foot">${foot}</div></div></dialog>`;
}

/* ---------- Product ---------- */
const REVIEWS = [["Arrived on time and matches the photos. I would order it again.", 5, "Retail", "1 unit"], ["We stock this in two shops. Units were consistent across the whole case.", 5, "Wholesale", "2 cases"], ["Good quality. One carton was dented, but nothing inside was damaged.", 4, "Wholesale", "1 case"]];
function Tabs({ tabs }) {
  const [on, setOn] = useState(0), ref = useRef(null);
  const key = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; const n = (on + d + tabs.length) % tabs.length; setOn(n); ref.current.children[n].focus(); };
  return html`<div className="tabs"><div role="tablist" ref=${ref} onKeyDown=${key}>${tabs.map((t, i) => html`<button type="button" role="tab" key=${t[0]} id=${"tab-" + i} aria-selected=${on === i} aria-controls="tab-panel" tabIndex=${on === i ? 0 : -1} onClick=${() => setOn(i)}>${t[0]}</button>`)}</div>
    <div role="tabpanel" id="tab-panel" aria-labelledby=${"tab-" + on}>${tabs[on][1]}</div></div>`;
}
function Gallery({ p }) {
  const v = views(p), [i, setI] = useState(0), ref = useRef(null);
  const to = n => { const k = (n + v.length) % v.length, b = ref.current; b.scrollTo({ left: k * b.clientWidth }); setI(k); };
  return html`<div className="gal"><div className="gal__main"><div className="gal__track" ref=${ref} tabIndex="0" role="region" aria-label="Product images" onScroll=${e => setI(Math.round(e.target.scrollLeft / e.target.clientWidth))}
      onKeyDown=${e => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); to(i + (e.key === "ArrowRight" ? 1 : -1)); } }}>${v.map(x => html`<img key=${x.label} src=${x.url} alt=${p.title + ", " + x.label.toLowerCase()} />`)}</div>
      ${p.badge && html`<${Badge} status=${p.badge} />`}
      ${v.length > 1 && html`<button type="button" className="gal__nav" aria-label="Previous image" onClick=${() => to(i - 1)}><${Ico} name="chevron-left" size=${20} /></button><button type="button" className="gal__nav gal__nav--r" aria-label="Next image" onClick=${() => to(i + 1)}><${Ico} name="chevron-right" size=${20} /></button>`}</div>
    ${v.length > 1 && html`<div className="gal__thumbs">${v.map((x, n) => html`<button type="button" key=${x.label} aria-pressed=${i === n} onClick=${() => to(n)}><img src=${x.url} alt="" /><span>${x.label}</span></button>`)}</div>`}</div>`;
}
function TierTable({ p, tiers, qty, view, pick }) {
  const rows = [{ min: 1, price: p.price, retail: true }].concat(tiers);
  let on = 0; rows.forEach((r, i) => { if (qty >= r.min) on = i; });
  return html`<table className="tiers mk-num"><caption className="mk-sr">Price by quantity</caption><thead><tr><th scope="col">Quantity</th><th scope="col">${view === "bulk" ? "Total" : "Unit price"}</th><th scope="col">Below retail</th></tr></thead><tbody>
    ${rows.map((r, i) => { const next = rows[i + 1], range = next ? num(r.min) + " to " + num(next.min - 1) : num(r.min) + " or more"; return html`<tr key=${r.min} className=${pick && i === on ? "on" : undefined} aria-current=${pick && i === on ? "true" : undefined}>
      <th scope="row">${pick ? html`<button type="button" disabled=${r.min > p.stock} onClick=${() => pick(r)}>${range}</button>` : html`<b>${range}</b>`}<small>${r.retail ? "Retail" : i === 1 ? "Wholesale, MOQ" : "Wholesale"}</small></th>
      <td><b>${money(view === "bulk" ? r.min * r.price : r.price)}</b><small>${view === "bulk" ? "for " + num(r.min) : "each"}</small></td><td>${r.retail ? "Retail price" : Math.round((1 - r.price / p.price) * 100) + "%"}</td></tr>`; })}
  </tbody></table>`;
}
function Product({ p }) {
  const { S, up, add, quote, go } = useApp();
  const tiers = tiersOf(S, p), first = tiers[0], whole = !!first && S.mode === "wholesale";
  const [qty, setQty] = useState(whole ? first.min : 1);
  // Changing Retail/Wholesale resets the quantity, unless the change came with a quantity of its own.
  const want = useRef(null), seen = useRef(whole);
  useEffect(() => { if (seen.current === whole) return; seen.current = whole; setQty(want.current || (whole ? first.min : 1)); want.current = null; }, [whole]);
  const switchTo = (mode, q) => { if (first && (mode === "wholesale") !== whole) want.current = q; up({ mode }); setQty(q); };
  const now = priceFor(p, qty, tiers), status = stockStatus(p), view = first ? S.view : "unit", tip = nudge(p, qty, tiers);
  const stop = p.stock <= 0 ? "Out of stock. Request a quote to order ahead." : qty > p.stock ? "Only " + units(p.stock) + " in stock. Order fewer, or request a quote for " + num(qty) + "."
    : whole && qty < first.min ? "The minimum wholesale order is " + units(first.min) + "." : null;
  const buy = () => { if (add(p, qty, true)) go("cart"); };
  const pick = r => switchTo(r.retail ? "retail" : "wholesale", r.min);
  const actions = html`<${Button} size="lg" disabled=${!!stop} onClick=${() => add(p, qty)}><${Ico} name="shopping-cart" />Add ${qty > 1 ? num(qty) + " " : ""}to Cart<//>
    ${(whole || stop) && S.settings.quotes ? html`<${Button} size="lg" variant="secondary" onClick=${() => quote(p, qty)}>Request Quote<//>` : html`<${Button} size="lg" variant="secondary" disabled=${!!stop} onClick=${buy}>Buy Now<//>`}`;
  const others = forSale(S).filter(x => x.id !== p.id), like = others.filter(x => x.cat === p.cat).concat(others.filter(x => x.cat !== p.cat)).slice(0, 4);
  return html`<main className="wrap page">
    <div className="crumbs"><a href="#home">Home</a><${Ico} name="chevron-right" /><a href="#products">Products</a><${Ico} name="chevron-right" /><span>${p.cat}</span></div>
    <div className="pdp"><${Gallery} p=${p} />
      <div className="pdp__info">
        <div><span className="muted">Sold by ${sellerOf(S, p)}</span><h1 className="section-h2">${p.title}</h1></div>
        <${StarRating} value=${p.rating} count=${p.reviews} />
        <div className="row"><${Badge} status=${status} /><span className="mk-num">${p.stock > 0 ? units(p.stock) + " available" : "None available"}</span>${first && html`<${Badge}>MOQ ${num(first.min)} for wholesale<//>`}</div>
        ${first && html`<div className="sec-head"><b>Price by quantity</b><${Segmented} label="Show prices as" options=${VIEWS} value=${view} onChange=${v => up({ view: v })} /></div>
          <${TierTable} p=${p} tiers=${tiers} qty=${qty} view=${view} pick=${pick} />`}
        <div className="buy">
          <div className="buy__top"><div><b>Quantity</b><${Stepper} name=${p.title} value=${qty} min=${whole ? first.min : 1} max=${p.stock || 1} step=${whole ? Math.max(1, Math.round(first.min / 10)) : 1} onChange=${setQty} /></div>
            <div className="buy__total mk-num" aria-live="polite">${view === "bulk" ? html`<b>${money(now.total)}</b><span>${num(qty)} at ${money(now.unit)} each</span>` : html`<b>${money(now.unit)}<small> each</small>${!now.tier && p.compareAt > p.price && html` <s>${money(p.compareAt)}</s>`}</b><span>${money(now.total)} for ${num(qty)}</span>`}</div></div>
          ${stop ? html`<div className="note note--bad" role="alert"><${Ico} name="info" /><span>${stop}</span>${whole && qty < first.min && html`<${Button} size="sm" variant="secondary" onClick=${() => switchTo("retail", qty)}>Buy ${num(qty)} at retail<//>`}</div>`
            : tip && html`<div className=${"note" + (tip.cheaper ? " note--good" : "")}><${Ico} name="layers" /><span>${tip.text}</span><${Button} size="sm" variant="secondary" onClick=${() => setQty(tip.to)}>Set to ${num(tip.to)}<//></div>`}
          <div className="buy__act">${actions}</div>
        </div>
      </div></div>
    <${Tabs} tabs=${[["Description", html`<div className="desc"><p>${p.desc}</p><dl>${(p.specs || []).map(s => html`<div key=${s[0]}><dt>${s[0]}</dt><dd>${s[1]}</dd></div>`)}</dl></div>`],
      ["Reviews (" + num(p.reviews) + ")", p.reviews ? html`<div className="revs"><div className="revs__sum"><b className="mk-num">${p.rating.toFixed(1)}</b><${StarRating} value=${p.rating} count=${p.reviews} /><span className="muted">Sample reviews that show the layout.</span></div><ul>${REVIEWS.map((r, i) => html`<li key=${i}><div className="row"><${StarRating} value=${r[1]} count=${1} /><${Badge}>${r[2]} buyer, ${r[3]}<//></div><p>${r[0]}</p></li>`)}</ul></div>` : html`<p className="muted">No reviews yet. Buyers can review a product after it arrives.</p>`],
      ["Delivery", html`<div className="desc"><p>Retail orders ship as parcels for ${money(STANDARD)}, or free over ${money(S.settings.freeOver)}. Wholesale quantities ship by freight for a flat ${money(FREIGHT)} an order.</p></div>`]]} />
    ${like.length > 0 && html`<section><h2 className="section-h2">More products</h2><div className="grid grid--4">${like.map(x => html`<${Card} key=${x.id} p=${x} />`)}</div></section>`}
    <div className="buybar"><div className="mk-num"><b>${money(now.total)}</b><span>${num(qty)} at ${money(now.unit)}</span></div><${Button} disabled=${!!stop} onClick=${() => add(p, qty)}>Add to Cart<//></div>
  </main>`;
}

/* ---------- Cart ---------- */
function Summary({ lines, speed, children }) {
  const { S } = useApp(), t = totals(S, lines, speed);
  const row = (a, b, c) => html`<div className=${c}><dt>${a}</dt><dd>${b}</dd></div>`;
  return html`<aside className="sum panel"><h2 className="card-title-h3">Order summary</h2><dl className="mk-num">
    ${t.retail > 0 && row("Retail items", money(t.retail))}${t.bulk > 0 && row("Wholesale items", money(t.bulk))}
    ${t.retail > 0 && row(speed === "express" ? "Express parcel" : "Standard parcel", t.parcel ? money(t.parcel) : "Free")}${t.freight > 0 && row("Freight", money(t.freight))}
    ${row("Total", money(t.total), "sum__total")}</dl>
    ${t.saved > 0 && html`<p className="sum__save mk-num">Wholesale prices save you ${money(t.saved)} against retail.</p>`}<p className="muted">Tax is not included.</p>${children}</aside>`;
}
function Cart() {
  const { S, setQty, go, shop } = useApp();
  const lines = cartLines(S), bad = lines.some(l => l.short);
  if (!lines.length) return html`<main className="wrap page"><h1 className="section-h2">Cart</h1><div className="empty"><b>Your cart is empty</b><span>Add single units or a wholesale lot to start.</span><${Button} onClick=${() => shop({})}>Browse products<//></div></main>`;
  return html`<main className="wrap page"><div className="title-row"><h1 className="section-h2">Cart</h1><span className="muted">${lines.length} ${lines.length === 1 ? "product" : "products"}</span></div>
    <div className="split"><ul className="lines">${lines.map(l => html`<li key=${l.p.id} className="panel">
      <a className="lines__img" href=${"#product-" + l.p.id} tabIndex="-1" aria-hidden="true"><img src=${photo(l.p)} alt="" /></a>
      <div className="lines__t"><a href=${"#product-" + l.p.id}>${l.p.title}</a><span className="muted">${sellerOf(S, l.p)}</span><span><${Badge} tone=${l.tier ? "success" : "neutral"}>${l.tier ? "Wholesale, " + num(l.tier.min) + "+ tier" : "Retail price"}<//></span></div>
      <button type="button" className="mk-iconbtn lines__x" aria-label=${"Remove " + l.p.title} onClick=${() => setQty(l.p, 0)}><${Ico} name="trash-2" /></button>
      <div className="lines__q"><${Stepper} name=${l.p.title} value=${l.qty} max=${l.p.stock} step=${l.tier ? Math.max(1, Math.round(l.p.moq / 10)) : 1} onChange=${q => setQty(l.p, q)} /></div>
      <div className="lines__p mk-num"><b>${money(l.total)}</b><span>${money(l.unit)} each</span></div>
      ${l.short ? html`<div className="note note--bad" role="alert"><${Ico} name="info" /><span>Only ${units(l.p.stock)} in stock.</span>${l.p.stock > 0 && html`<${Button} size="sm" variant="secondary" onClick=${() => setQty(l.p, l.p.stock)}>Set to ${num(l.p.stock)}<//>`}</div>`
        : l.nudge && html`<div className=${"note" + (l.nudge.cheaper ? " note--good" : "")}><${Ico} name="layers" /><span>${l.nudge.text}</span><${Button} size="sm" variant="secondary" onClick=${() => setQty(l.p, l.nudge.to)}>Set to ${num(l.nudge.to)}<//></div>`}
    </li>`)}</ul>
    <${Summary} lines=${lines}><${Button} size="lg" fullWidth disabled=${bad} onClick=${() => go("checkout")}>Go to checkout<//><//></div></main>`;
}

/* ---------- Checkout ---------- */
const PAY = [["card", "credit-card", "Card", "Paid when you place the order."], ["mobile", "smartphone", "Mobile money", "Approve a prompt on your phone, such as M-Pesa."], ["bank", "landmark", "Bank transfer", "The order ships after the transfer arrives."]];
function Choice({ name, options, value, onChange }) {
  return html`<div className="choices">${options.map(o => html`<label key=${o[0]} className="choice"><input type="radio" name=${name} checked=${value === o[0]} onChange=${() => onChange(o[0])} /><${Ico} name=${o[1]} size=${20} /><span><b>${o[2]}</b><small>${o[3]}</small></span></label>`)}</div>`;
}
function Checkout() {
  const { S, place, shop } = useApp();
  const lines = cartLines(S), t = totals(S, lines), bulk = t.bulk > 0;
  const [v, setV] = useState({ name: "", email: "", phone: "", street: "", city: "", country: "Kenya", company: "", po: "" }), [err, setErr] = useState({}), [speed, setSpeed] = useState("standard"), [pay, setPay] = useState("card"), form = useRef(null);
  if (S.order) return html`<main className="wrap page"><div className="done panel"><${Ico} name="circle-check" size=${40} /><h1 className="section-h2">Order ${S.order.id} placed</h1><p>${S.order.status === "Paid" ? "Payment of " : "We are waiting for a transfer of "}<b className="mk-num">${money(S.order.amount)}</b>${S.order.status === "Paid" ? " is recorded." : "."} It now appears in the Super Admin transactions. This is a preview, so nothing was charged.</p><div className="row"><${Button} onClick=${() => shop({})}>Keep shopping<//></div></div></main>`;
  if (!lines.length || lines.some(l => l.short)) return html`<${Cart} />`;
  const field = (k, label, more) => html`<${TextField} id=${"checkout-" + k} label=${label} value=${v[k]} error=${err[k]} onChange=${e => setV({ ...v, [k]: e.target.value })} ...${more} />`;
  const submit = e => {
    e.preventDefault();
    const x = {};
    if (!v.name.trim()) x.name = "Enter the name of the person receiving the order.";
    if (!/^\S+@\S+\.\S+$/.test(v.email)) x.email = "Enter an email such as name@example.com.";
    if (v.phone.replace(/\D/g, "").length < 7) x.phone = "Enter a phone number the driver can call.";
    if (!v.street.trim()) x.street = "Enter a street address.";
    if (!v.city.trim()) x.city = "Enter a town or city.";
    setErr(x);
    if (Object.keys(x).length) setTimeout(() => { const b = form.current.querySelector("[aria-invalid=true]"); if (b) b.focus(); });
    else place(lines, totals(S, lines, speed).total, v.company || v.name, pay);
  };
  return html`<main className="wrap page"><h1 className="section-h2">Checkout</h1><form className="split" ref=${form} onSubmit=${submit} noValidate><div className="stack stack--lg">
    <section className="panel stack"><h2 className="card-title-h3">Contact and address</h2>
      <div className="two">${field("name", "Full name", { autoComplete: "name" })}${field("email", "Email", { type: "email", autoComplete: "email" })}</div>
      <div className="two">${field("phone", "Phone", { type: "tel", autoComplete: "tel" })}<${SelectField} id="checkout-country" label="Country" value=${v.country} onChange=${e => setV({ ...v, country: e.target.value })} options=${["Kenya", "Uganda", "Tanzania", "Rwanda", "Ethiopia", "United Kingdom", "United States"].map(c => ({ value: c, label: c }))} /></div>
      <div className="two">${field("street", "Street address", { autoComplete: "street-address" })}${field("city", "Town or city", { autoComplete: "address-level2" })}</div>
      ${bulk && html`<div className="two">${field("company", "Company", { optional: true, autoComplete: "organization" })}${field("po", "Purchase order number", { optional: true })}</div>`}</section>
    <section className="panel stack"><h2 className="card-title-h3">Shipping</h2>
      ${t.retail > 0 && html`<${Choice} name="speed" value=${speed} onChange=${setSpeed} options=${[["standard", "truck", "Standard parcel, " + (t.retail >= S.settings.freeOver ? "free" : money(STANDARD)), "3 to 5 working days"], ["express", "timer", "Express parcel, " + money(EXPRESS), "1 to 2 working days"]]} />`}
      ${bulk && html`<div className="note"><${Ico} name="package" /><span>Wholesale items ship by freight for ${money(FREIGHT)}${t.retail > 0 ? ", separately from your retail items" : ""}.</span></div>`}</section>
    <section className="panel stack"><h2 className="card-title-h3">Payment</h2><${Choice} name="pay" value=${pay} onChange=${setPay} options=${PAY} />
      ${pay === "card" && html`<div className="stack"><${TextField} id="sample-a" label="Card" disabled value="4242 4242 4242 4242 (sample)" readOnly hint="Locked in this preview. A payment provider supplies this form in the live store." /></div>`}
      ${pay === "mobile" && html`<p className="muted">The prompt goes to the phone number above.</p>`}
      ${pay === "bank" && html`<p className="muted">Bank details and the reference come with your order confirmation.</p>`}</section>
  </div><${Summary} lines=${lines} speed=${speed}><ul className="mini">${lines.map(l => html`<li key=${l.p.id}><img src=${photo(l.p)} alt="" /><span>${l.p.title}</span><b className="mk-num">${num(l.qty)} × ${money(l.unit)}</b></li>`)}</ul><${Button} type="submit" size="lg" fullWidth>Place order<//><//></form></main>`;
}

/* ---------- Contact ---------- */
function Contact() {
  const { S, up, toast } = useApp();
  const blank = { name: "", email: "", topic: "", msg: "" }, [v, setV] = useState(blank), [err, setErr] = useState({});
  const set = k => e => setV({ ...v, [k]: e.target.value });
  const send = e => {
    e.preventDefault();
    const x = {};
    if (!v.name.trim()) x.name = "Enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(v.email)) x.email = "Enter an email such as name@example.com.";
    if (!v.topic) x.topic = "Choose a topic.";
    if (v.msg.trim().length < 10) x.msg = "Describe what you need in a sentence or two.";
    setErr(x);
    if (Object.keys(x).length) return;
    // Every message starts unassigned. Only the Super Admin routes it to a branch.
    up(s => ({ msgs: [{ id: "m" + Date.now(), date: today(), from: v.name.trim(), email: v.email.trim(), topic: v.topic, branch: null, text: v.msg.trim(), log: [] }].concat(s.msgs) }));
    setV(blank); toast("Message sent.");
  };
  const faq = [["Do I have to choose between retail and wholesale?", "No. The quantity decides the price. Order below the minimum and you pay retail, and reach the minimum and the wholesale tier applies. The switch in the header only changes which price you see first."],
    ["Can I mix products to reach a minimum order?", "No. Each product has its own minimum order quantity, or MOQ, because each branch packs and prices it separately."],
    ["Can one order hold retail and wholesale items?", "Yes. You pay once. Retail items ship as a parcel and wholesale items ship by freight."],
    ["What if I need more than is in stock?", "Request a quote from the product page with your quantity, target price and date."]];
  return html`<main className="wrap page page--roomy">
    <div><h1 className="display-h1">Contact</h1><p className="muted">Send a message, or go straight to the right team.</p></div>
    <section className="contact"><form className="panel stack" onSubmit=${send} noValidate><h2 className="section-h2">Send a message</h2>
      <div className="two"><${TextField} id="contact-name" label="Name" value=${v.name} error=${err.name} onChange=${set("name")} /><${TextField} id="contact-email" label="Email" type="email" value=${v.email} error=${err.email} onChange=${set("email")} /></div>
      <${SelectField} id="contact-topic" label="Topic" value=${v.topic} error=${err.topic} onChange=${set("topic")} options=${["", "A retail order", "A wholesale order", "A delivery", "Something else"].map(o => ({ value: o, label: o || "Choose a topic" }))} />
      <${TextField} id="contact-msg" label="Message" multiline rows=${6} value=${v.msg} error=${err.msg} onChange=${set("msg")} /><div><${Button} type="submit" size="lg">Send message<//></div></form>
      <div className="stack">${[["package", "Order support", "Deliveries, returns and refunds", S.settings.support, "555 0142"], ["layers", "Wholesale desk", "Tier prices, quotes and freight", "wholesale@marketplace.example", "555 0143"], ["store", "Branch help", "Opening hours, collection and local stock", "branches@marketplace.example", "555 0144"]].map(c => html`<div key=${c[1]} className="panel help"><span><${Ico} name=${c[0]} size=${20} /></span><div><h3 className="card-title-h3">${c[1]}</h3><p className="muted">${c[2]}</p><b>${c[3]}</b><b className="mk-num">${c[4]}</b></div></div>`)}</div></section>
    <section><h2 className="section-h2">Common questions</h2><div className="faq">${faq.map((f, i) => html`<details key=${i} open=${i === 0}><summary>${f[0]}<${Ico} name="chevron-down" /></summary><p>${f[1]}</p></details>`)}</div></section>
  </main>`;
}

/* ---------- About ---------- */
function About() {
  const { S, shop } = useApp();
  const p = forSale(S).find(x => x.stock > 0 && tiersOf(S, x).length > 1), t = p && tiersOf(S, p);
  const how = [["shopping-cart", "Retail", "Buy a single unit at the retail price. Parcels take 3 to 5 working days."], ["layers", "Wholesale", "Reach a product's minimum order and the wholesale tier applies by itself."], ["file-text", "Quotes", "Ask the branch for a price on larger orders, custom print or a delivery date."]];
  return html`<main className="wrap page page--roomy">
    <section className="about"><div><h1 className="display-h1">One marketplace for single buyers and bulk buyers</h1><p>${S.settings.name} lists products from its branches at two kinds of price: retail for one unit, and wholesale tiers for quantity.</p></div>
      <div className="about__art"><img src=${svgUrl(ART.mug)} alt="" /><img src=${svgUrl(ART.cartons)} alt="" /><img src=${svgUrl(ART.tee)} alt="" /></div></section>
    <section><h2 className="section-h2">How buying works</h2><div className="how">${how.map(h => html`<div key=${h[1]} className="panel help"><span><${Ico} name=${h[0]} size=${20} /></span><div><h3 className="card-title-h3">${h[1]}</h3><p className="muted">${h[2]}</p></div></div>`)}</div></section>
    ${p && html`<section><h2 className="section-h2">One product, priced by quantity</h2><div className="example panel"><img src=${photo(p)} alt="" /><div className="stack"><b>${p.title}</b><${TierTable} p=${p} tiers=${t} qty=${1} view="unit" /><div className="row"><${Button} onClick=${() => shop({})}>Browse products<//><a className="textlink" href="#contact">Contact us</a></div></div></div></section>`}
  </main>`;
}
