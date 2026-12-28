/* The app: routes on the hash, holds the state, and talks to the preview bar around it. */
const pad = n => String(n).padStart(2, "0");
const today = () => { const d = new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
const day = s => { const [y, m, d] = s.split("-"); return Number(d) + " " + MONTHS[m - 1] + " " + y; };
const parse = () => { const h = location.hash.slice(1) || "home"; return h.startsWith("product-") ? ["product", h.slice(8)] : [h]; };
const tell = m => { try { if (parent !== window) parent.postMessage(m, "*"); } catch (e) {} };

function App() {
  const [S, setS] = useState(load), [route, setRoute] = useState(parse), [sel, setSel] = useState(NO_FILTER), [msg, setMsg] = useState(null), [q, setQuote] = useState(null);
  const up = patch => setS(s => ({ ...s, ...(typeof patch === "function" ? patch(s) : patch) }));
  const go = h => { location.hash = h; };
  const toast = text => setMsg({ text, id: Date.now() });
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }, [S]);
  useEffect(() => { if (!msg) return; const t = setTimeout(() => setMsg(null), 3500); return () => clearTimeout(t); }, [msg]);
  useEffect(() => {
    const change = () => { const r = parse(); setRoute(r); setQuote(null); window.scrollTo(0, 0); tell({ at: r[0], hash: location.hash.slice(1) }); if (r[0] !== "checkout") setS(s => s.order ? { ...s, order: null } : s); };
    const hear = e => { if (e.source !== parent || !e.data) return; if (e.data.go) go(e.data.go); if (e.data.reset) { setS(fresh()); setSel(NO_FILTER); go("home"); toast("Sample data is reset."); } };
    addEventListener("hashchange", change); addEventListener("message", hear);
    tell({ at: route[0], hash: location.hash.slice(1), ready: true });
    return () => { removeEventListener("hashchange", change); removeEventListener("message", hear); };
  }, []);
  const shop = s => { setSel({ ...NO_FILTER, ...s }); go("products"); window.scrollTo(0, 0); };
  const setQty = (p, qty) => up(s => ({ cart: qty > 0 ? s.cart.map(c => c.id === p.id ? { ...c, qty } : c) : s.cart.filter(c => c.id !== p.id) }));
  // Adds to what is already in the cart, never past the stock. `quiet` is Buy Now, which moves on by itself.
  const add = (p, n, quiet) => {
    const had = (S.cart.find(c => c.id === p.id) || {}).qty || 0;
    if (quiet && had >= n) return true;
    const want = quiet ? n : had + n;
    if (want > p.stock) { toast("Only " + units(p.stock) + " in stock" + (had ? ", and " + num(had) + (had === 1 ? " is" : " are") + " in your cart." : ".")); return false; }
    up(s => ({ cart: had ? s.cart.map(c => c.id === p.id ? { ...c, qty: want } : c) : s.cart.concat({ id: p.id, qty: want }) }));
    if (!quiet) { const now = priceFor(p, want, tiersOf(S, p)); toast(units(want) + " in your cart at " + money(now.unit) + " each" + (now.tier ? ", wholesale." : ".")); }
    return true;
  };
  const place = (lines, amount, buyer, pay) => {
    const t = totals(S, lines), last = Math.max(...S.txns.map(x => Number(x.id.slice(3)))), status = pay === "bank" ? "Pending" : "Paid";
    const order = { id: "MK-" + (last + 1), date: today(), buyer, type: t.retail && t.bulk ? "Mixed" : t.bulk ? "Wholesale" : "Retail", amount, status };
    up(s => { const x = s.extra || { retail: 0, wholesale: 0, orders: 0 }; return { order, cart: [], txns: [order].concat(s.txns), extra: { retail: x.retail + t.retail, wholesale: x.wholesale + t.bulk, orders: x.orders + 1 },
      products: s.products.map(p => { const l = lines.find(y => y.p.id === p.id); return l ? { ...p, stock: p.stock - l.qty } : p; }) }; });
    window.scrollTo(0, 0);
  };
  const api = { S, up, go, route, sel, setSel, shop, add, setQty, place, toast, quote: (p, qty) => setQuote({ p, qty }) };
  const item = route[0] === "product" && forSale(S).find(p => p.id === route[1]);
  const admin = route[0] === "super-admin" || route[0] === "sub-admin";
  const page = { home: Home, products: Products, cart: Cart, checkout: Checkout, about: About, contact: Contact, "super-admin": SuperAdmin, "sub-admin": SubAdmin }[route[0]];
  return html`<${Ctx.Provider} value=${api}><div className="mk app">
    ${!admin && html`<${Header} />`}
    ${item ? html`<${Product} key=${item.id} p=${item} />` : page ? html`<${page} />` : html`<main className="wrap page"><div className="empty"><b>This product is not for sale</b><span>It was deleted, or its branch is not active.</span><${Button} onClick=${() => shop({})}>Browse products<//></div></main>`}
    ${!admin && html`<${Footer} />`}
    ${q && html`<${QuoteDialog} p=${q.p} qty=${q.qty} onClose=${() => setQuote(null)} />`}
    <div className="toast-box" role="status">${msg && html`<div className="toast" key=${msg.id}>${msg.text}</div>`}</div>
  </div><//>`;
}
ReactDOM.createRoot(document.getElementById("root")).render(html`<${App} />`);
