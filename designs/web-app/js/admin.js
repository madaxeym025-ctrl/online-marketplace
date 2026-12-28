/* Dashboards. A Sub-Admin manages one branch and never receives revenue, payouts, settings, other admins or other branches' orders and messages. */

function AdminShell({ role, who, items, on, pick, children }) {
  const { S } = useApp();
  return html`<div className="adm"><aside className="adm__side"><div className="adm__brand"><span className="logo">${S.settings.name}</span><${Badge}>${role}<//></div>
    <nav aria-label="Dashboard">${items.map(i => html`<button type="button" key=${i[0]} aria-current=${on === i[0] ? "page" : undefined} onClick=${() => pick(i[0])}><${Ico} name=${i[1]} size=${18} /><span>${i[2]}</span>${i[3] && html`<em className="mk-num" aria-label=${i[3] + " waiting"}>${i[3]}</em>`}</button>`)}</nav>
    <div className="adm__who"><b>${who[0]}</b><span>${who[1]}</span><a href="#home">View store</a></div></aside>
    <main className="adm__main">${children}</main></div>`;
}

/* ---------- Revenue chart: stacked columns, one axis, with a table of the same figures ---------- */
function RevenueChart({ rows }) {
  const [hot, setHot] = useState(null), [asTable, setAsTable] = useState(false);
  const peak = Math.max(...rows.map(r => r.retail + r.wholesale)), stepBy = [10000, 20000, 25000, 50000].find(s => peak / s <= 5) || 100000, top = Math.ceil(peak / stepBy) * stepBy;
  const ticks = Array.from({ length: top / stepBy + 1 }, (_, i) => i * stepBy);
  const r = hot !== null && rows[hot];
  return html`<section className="panel chart"><div className="sec-head"><h2 className="card-title-h3">Revenue by month</h2>
      <div className="row"><span className="key"><i className="key--w"></i>Wholesale</span><span className="key"><i className="key--r"></i>Retail</span><${Button} variant="ghost" size="sm" onClick=${() => setAsTable(!asTable)}><${Ico} name=${asTable ? "chart-column" : "table"} />${asTable ? "Show chart" : "Show table"}<//></div></div>
    ${asTable ? html`<div className="scroll"><table className="tiers mk-num"><thead><tr><th scope="col">Month</th><th scope="col">Retail</th><th scope="col">Wholesale</th><th scope="col">Total</th></tr></thead><tbody>${rows.map(x => html`<tr key=${x.label + x.year}><th scope="row">${x.label} ${x.year}</th><td>${money(x.retail)}</td><td>${money(x.wholesale)}</td><td>${money(x.retail + x.wholesale)}</td></tr>`)}</tbody></table></div>`
      : html`<div className="plot" onMouseLeave=${() => setHot(null)}>
        <div className="plot__grid" aria-hidden="true">${ticks.map(t => html`<div key=${t} style=${{ bottom: t / top * 100 + "%" }}><span className="mk-num">${t ? "$" + t / 1000 + "K" : "$0"}</span></div>`)}</div>
        <div className=${"plot__cols" + (rows.length > 6 ? " plot--many" : "")}>${rows.map((x, i) => html`<button type="button" key=${x.label + x.year} className=${hot === i ? "on" : ""} onMouseEnter=${() => setHot(i)} onFocus=${() => setHot(i)} onBlur=${() => setHot(null)} onClick=${() => setHot(i)}
          aria-label=${x.label + " " + x.year + ": retail " + money(x.retail) + ", wholesale " + money(x.wholesale)}>
          <span className="plot__bar"><i className="key--r" style=${{ height: x.retail / top * 100 + "%" }}></i><i className="key--w" style=${{ height: x.wholesale / top * 100 + "%" }}></i></span><em>${x.label}</em></button>`)}</div>
        ${r && html`<div className="tip mk-num" style=${{ left: Math.min(78, Math.max(18, (hot + .5) / rows.length * 100)) + "%" }}><b>${r.label} ${r.year}</b><span><i className="key--r"></i>Retail<b>${money(r.retail)}</b></span><span><i className="key--w"></i>Wholesale<b>${money(r.wholesale)}</b></span><span>Total<b>${money(r.retail + r.wholesale)}</b></span></div>`}
      </div>`}</section>`;
}

/* ---------- Super Admin ---------- */
const SUPER = [["overview", "layout-dashboard", "Overview"], ["admins", "users", "Manage admins"], ["restock", "clipboard-list", "Restock orders"], ["messages", "inbox", "Messages"], ["money", "receipt", "Transactions"], ["settings", "settings", "Settings"]];
function SuperAdmin() {
  const { S, up, toast } = useApp();
  const [on, setOn] = useState("overview"), [span, setSpan] = useState(12), [ask, setAsk] = useState(null), [tab, setTab] = useState("txns"), [inv, setInv] = useState(null);
  const go = id => { setOn(id); document.getElementById("sec-" + id).scrollIntoView({ block: "start" }); };
  const x = S.extra || { retail: 0, wholesale: 0, orders: 0 };
  const data = REVENUE.map((r, i) => i === REVENUE.length - 1 ? { ...r, retail: r.retail + x.retail, wholesale: r.wholesale + x.wholesale, orders: r.orders + x.orders } : r);
  const now = data.slice(-span), was = data.slice(-2 * span, -span), sum = (l, f) => l.reduce((a, r) => a + f(r), 0);
  const gross = r => r.retail + r.wholesale, net = r => gross(r) - r.less, count = r => r.orders;
  const kpi = f => [sum(now, f), (sum(now, f) / sum(was, f) - 1) * 100], whole = v => "$" + num(Math.round(v)), note = "vs previous " + span + " months";
  const [rev, revT] = kpi(gross), [nets, netT] = kpi(net), [ords, ordT] = kpi(count);
  const live = S.admins.filter(a => a.status === "Active").length;
  const setAdmin = (id, status) => up(s => ({ admins: s.admins.map(a => a.id === id ? { ...a, status } : a) }));
  const act = (what, a) => {
    if (what === "approve" || what === "restore") { setAdmin(a.id, "Active"); toast(a.name + " is active."); }
    else setAsk({ what, a });
  };
  const confirm = () => {
    const { what, a } = ask;
    if (what === "suspend") { setAdmin(a.id, "Suspended"); toast(a.name + " is suspended."); }
    if (what === "remove") { up(s => ({ admins: s.admins.filter(y => y.id !== a.id), products: s.products.filter(p => p.seller !== a.id), msgs: s.msgs.map(m => m.branch === a.id ? { ...m, branch: null } : m) })); toast(a.name + " is removed."); }
    if (what === "pay") { up(s => ({ payouts: s.payouts.map(y => y.id === a.id ? { ...y, status: "Paid", fee: s.settings.commission } : y) })); toast("Payout " + a.id + " is approved."); }
    setAsk(null);
  };
  const admins = S.admins.map(a => ({ ...a, products: S.products.filter(p => p.seller === a.id).length }));
  const payouts = S.payouts.map(p => { const fee = p.fee === undefined ? S.settings.commission : p.fee; return { ...p, fee: p.gross * fee / 100, net: p.gross * (1 - fee / 100) }; });
  const count2 = ask && ask.a.store && admins.find(a => a.id === ask.a.id);
  const cash = k => r => money(r[k]), badge = r => html`<${Badge} status=${r.status} />`;
  const invite = () => {
    const e = {};
    if (!inv.name.trim()) e.name = "Enter the person's name.";
    if (!inv.store.trim()) e.store = "Enter the branch name.";
    if (!/^\S+@\S+\.\S+$/.test(inv.email)) e.email = "Enter an email such as name@store.com.";
    if (Object.keys(e).length) return setInv({ ...inv, err: e });
    up(s => ({ admins: s.admins.concat({ id: "a" + Date.now(), name: inv.name.trim(), store: inv.store.trim(), email: inv.email, status: "Pending", joined: today() }) }));
    setInv(null); toast("Added as Pending. This preview does not send the invitation.");
  };
  const f = k => ({ id: "invite-" + k, value: inv[k], error: (inv.err || {})[k], onChange: e => setInv({ ...inv, [k]: e.target.value }) });
  return html`<${AdminShell} role="Super Admin" who=${["Platform owner", "Full access"]} items=${SUPER.map(i => i.concat({ restock: S.restocks.filter(o => o.status === "Pending").length, messages: waiting(S.msgs) }[i[0]] || []))} on=${on} pick=${go}>
    <section id="sec-overview"><div className="title-row"><h1 className="section-h2">Overview</h1><${Segmented} label="Period" options=${[[3, "3 months"], [6, "6 months"], [12, "12 months"]]} value=${span} onChange=${setSpan} /></div>
      <div className="kpis"><${KpiCard} title="Total Revenue" icon="dollar-sign" value=${whole(rev)} trend=${revT} note=${note} /><${KpiCard} title="Net Sales" icon="trending-up" value=${whole(nets)} trend=${netT} note="after refunds and discounts" />
        <${KpiCard} title="Orders" icon="package" value=${num(ords)} trend=${ordT} note=${note} /><${KpiCard} title="Active Sub-Admins" icon="users" value=${String(live)} note=${"of " + S.admins.length + " accounts"} /></div>
      <${RevenueChart} rows=${now} /></section>
    <section id="sec-admins"><div className="sec-head"><h2 className="section-h2">Manage admins</h2><${Button} onClick=${() => setInv({ name: "", store: "", email: "" })}><${Ico} name="user-plus" />Add Sub-Admin<//></div>
      <${DataTable} caption="Sub-admins" searchLabel="Search sub-admins" rows=${admins} pageSize=${8} filters=${[{ key: "status", label: "Status", options: ["Active", "Pending", "Suspended"], allLabel: "All statuses" }]}
        columns=${[{ key: "name", label: "Name" }, { key: "store", label: "Branch" }, { key: "email", label: "Email" }, { key: "products", label: "Products", numeric: true }, { key: "joined", label: "Joined", render: r => day(r.joined) }, { key: "status", label: "Status", render: badge }]}
        actions=${[{ id: "approve", label: "Approve", when: r => r.status === "Pending" }, { id: "restore", label: "Reactivate", when: r => r.status === "Suspended" }, { id: "suspend", label: "Suspend", danger: true, when: r => r.status === "Active" }, { id: "remove", label: "Remove", danger: true }]} onAction=${act} /></section>
    <section id="sec-restock"><h2 className="section-h2">Restock orders</h2><${RestockAdmin} /></section>
    <section id="sec-messages"><h2 className="section-h2">Contact messages</h2><${Inbox} /></section>
    <section id="sec-money"><div className="sec-head"><h2 className="section-h2">Transactions and payouts</h2><${Segmented} label="Show" options=${[["txns", "Transactions"], ["payouts", "Payouts"]]} value=${tab} onChange=${setTab} /></div>
      ${tab === "txns" ? html`<${DataTable} key="t" caption="Recent transactions" searchLabel="Search orders and buyers" rows=${S.txns} pageSize=${8} filters=${[{ key: "type", label: "Type", options: ["Retail", "Wholesale", "Mixed"], allLabel: "All types" }, { key: "status", label: "Status", options: ["Paid", "Pending"], allLabel: "All statuses" }]}
          columns=${[{ key: "id", label: "Order" }, { key: "date", label: "Date", render: r => day(r.date) }, { key: "buyer", label: "Buyer" }, { key: "type", label: "Type" }, { key: "amount", label: "Amount", numeric: true, render: cash("amount") }, { key: "status", label: "Status", render: badge }]} />`
        : html`<${DataTable} key="p" caption="Recent payouts" searchLabel="Search payouts" rows=${payouts} pageSize=${8} columns=${[{ key: "id", label: "Payout" }, { key: "store", label: "Branch" }, { key: "period", label: "Period", sortable: false }, { key: "gross", label: "Sales", numeric: true, render: cash("gross") }, { key: "fee", label: "Commission", numeric: true, render: cash("fee") }, { key: "net", label: "To pay", numeric: true, render: cash("net") }, { key: "status", label: "Status", render: badge }]}
          actions=${[{ id: "pay", label: "Approve", when: r => r.status === "Pending" }]} onAction=${act} />`}</section>
    <section id="sec-settings"><h2 className="section-h2">Platform settings</h2><${Settings} /></section>
    <${ConfirmModal} open=${!!ask} tone=${ask && ask.what === "pay" ? "primary" : "danger"} title=${!ask ? "" : ask.what === "pay" ? "Approve payout " + ask.a.id + "?" : (ask.what === "suspend" ? "Suspend " : "Remove ") + ask.a.name + "?"} confirmLabel=${!ask ? "" : { pay: "Approve payout", suspend: "Suspend", remove: "Remove" }[ask.what]} onConfirm=${confirm} onCancel=${() => setAsk(null)}>
      ${ask && (ask.what === "pay" ? money(ask.a.net) + " goes to " + ask.a.store + ". A payout cannot be recalled." : ask.what === "suspend" ? "Their " + count2.products + " products leave the store until you reactivate the account." : "Their account and " + count2.products + " products are deleted. This cannot be undone.")}<//>
    ${inv && html`<${ConfirmModal} open tone="primary" title="Add a sub-admin" confirmLabel="Add Sub-Admin" onConfirm=${invite} onCancel=${() => setInv(null)}><div className="stack"><p>They manage one branch: its products, restock requests and messages. The account stays Pending until you approve it.</p><${TextField} label="Name" ...${f("name")} /><${TextField} label="Branch" ...${f("store")} /><${TextField} label="Email" type="email" ...${f("email")} /></div><//>`}
  <//>`;
}
function Settings() {
  const { S, up, toast } = useApp();
  const [v, setV] = useState({ ...S.settings, commission: String(S.settings.commission), freeOver: String(S.settings.freeOver) }), [err, setErr] = useState({});
  const set = k => e => setV({ ...v, [k]: e.target.value });
  const save = e => {
    e.preventDefault();
    const x = {}, c = Number(v.commission), o = Number(v.freeOver);
    if (!v.name.trim()) x.name = "Enter a name.";
    if (v.commission === "" || !(c >= 0 && c <= 50)) x.commission = "Enter a rate from 0 to 50.";
    if (v.freeOver === "" || !(o >= 0)) x.freeOver = "Enter $0 or more.";
    setErr(x);
    if (!Object.keys(x).length) { up({ settings: { ...v, name: v.name.trim(), commission: c, freeOver: o } }); toast("Settings saved."); }
  };
  return html`<form className="panel stack" onSubmit=${save} noValidate>
    <div className="two"><${TextField} id="set-name" label="Platform name" value=${v.name} error=${err.name} onChange=${set("name")} /><${TextField} id="set-support" label="Support email" type="email" value=${v.support} onChange=${set("support")} /></div>
    <div className="two"><${TextField} id="set-commission" label="Commission (%)" inputMode="decimal" value=${v.commission} error=${err.commission} hint="Applies to payouts that are not approved yet." onChange=${set("commission")} /><${SelectField} id="set-payout" label="Payout day" value=${v.payoutDay} onChange=${set("payoutDay")} options=${["Monday", "Wednesday", "Friday"].map(d => ({ value: d, label: d }))} /></div>
    <div className="two"><${TextField} id="set-free" label="Free parcel delivery over" prefix="$" inputMode="decimal" value=${v.freeOver} error=${err.freeOver} onChange=${set("freeOver")} /><${SelectField} id="set-access" label="Who sees wholesale prices" value=${v.access} onChange=${set("access")} hint="Try the second option, then open the store." options=${[{ value: "everyone", label: "Everyone" }, { value: "approved", label: "Approved business accounts" }]} /></div>
    <label className="mk-check"><input id="set-quotes" type="checkbox" checked=${v.quotes} onChange=${e => setV({ ...v, quotes: e.target.checked })} /><span>Let buyers request quotes</span></label>
    <div><${Button} type="submit">Save settings<//></div></form>`;
}

/* ---------- Sub-Admin ---------- */
function SubAdmin() {
  const { S, up, toast } = useApp();
  const [edit, setEdit] = useState(null), [tab, setTab] = useState("list"), [ask, setAsk] = useState(null), [stock, setStock] = useState("");
  const me = S.admins.find(a => a.id === ME);
  const items = [["list", "package", "My products"], ["new", "plus", "Add product"], ["orders", "clipboard-list", "Branch Orders"], ["messages", "inbox", "Messages", waiting(inboxFor(S, ME))]];
  const pick = id => { setEdit(id === "new" ? {} : null); setTab(id === "new" ? "list" : id); window.scrollTo(0, 0); };
  if (!me || me.status !== "Active") return html`<main className="wrap page"><div className="done panel"><${Ico} name="lock" size=${40} /><h1 className="section-h2">This account is ${me ? me.status.toLowerCase() : "removed"}</h1><p>${me ? "A Super Admin must reactivate it before you can manage products." : "Reset the sample data to bring it back."}</p></div></main>`;
  const mine = S.products.filter(p => p.seller === ME).map(p => ({ ...p, status: stockStatus(p) }));
  const n = s => mine.filter(p => p.status === s).length;
  const act = (what, p) => { if (what === "edit") { setEdit(p); window.scrollTo(0, 0); } else { setStock(String(p.stock)); setAsk({ what, p }); } };
  const bad = ask && ask.what === "stock" && !/^\d+$/.test(stock.trim());
  const confirm = () => {
    if (bad) return;
    if (ask.what === "stock") { up(s => ({ products: s.products.map(p => p.id === ask.p.id ? { ...p, stock: Number(stock) } : p) })); toast("Stock updated."); }
    else { up(s => ({ products: s.products.filter(p => p.id !== ask.p.id) })); toast("Product deleted."); }
    setAsk(null);
  };
  const save = p => { up(s => ({ products: s.products.some(x => x.id === p.id) ? s.products.map(x => x.id === p.id ? p : x) : [p].concat(s.products) })); setEdit(null); window.scrollTo(0, 0); toast(p.title + " is saved."); };
  return html`<${AdminShell} role="Sub-Admin" who=${[me.name, "Branch manager, " + me.store]} items=${items} on=${edit ? (edit.id ? "" : "new") : tab} pick=${pick}>
    ${edit ? html`<${ProductForm} key=${edit.id || "new"} from=${edit} onSave=${save} onCancel=${() => pick("list")} />` : tab === "orders" ? html`<${BranchOrders} me=${me} mine=${mine} />` : tab === "messages" ? html`<section><h1 className="section-h2">Messages</h1><${Inbox} me=${me} /></section>` : html`<section>
      <div className="title-row"><h1 className="section-h2">My products</h1><${Button} onClick=${() => pick("new")}><${Ico} name="plus" />Add product<//></div>
      <div className="kpis"><${KpiCard} title="My products" icon="package" value=${num(mine.length)} note=${me.store} /><${KpiCard} title="In Stock" icon="check" value=${num(n("In Stock"))} note="can fill a wholesale order" /><${KpiCard} title="Low Stock" icon="triangle-alert" value=${num(n("Low Stock"))} note="below the minimum order" /><${KpiCard} title="Out of Stock" icon="x" value=${num(n("Out of Stock"))} note="cannot be bought" /></div>
      <${DataTable} caption="My products" searchLabel="Search my products" rows=${mine} pageSize=${10} emptyText="Add your first product to start selling."
        filters=${[{ key: "status", label: "Stock status", options: ["In Stock", "Low Stock", "Out of Stock"], allLabel: "All stock" }, { key: "cat", label: "Category", options: [...new Set(mine.map(p => p.cat))], allLabel: "All categories" }]}
        columns=${[{ key: "title", label: "Product", render: p => html`<span className="cellp"><img src=${photo(p)} alt="" /><span>${p.title}</span></span>` }, { key: "price", label: "Retail", numeric: true, render: p => money(p.price) }, { key: "moq", label: "MOQ", numeric: true, render: p => p.moq ? num(p.moq) : "None" },
          { key: "tiers", label: "Wholesale", numeric: true, sortable: false, render: p => p.tiers.length ? money(p.tiers[p.tiers.length - 1].price) + " to " + money(p.tiers[0].price) : "Not offered" }, { key: "stock", label: "Stock", numeric: true, render: p => num(p.stock) }, { key: "status", label: "Status", render: p => html`<${Badge} status=${p.status} />` }]}
        actions=${[{ id: "edit", label: "Edit" }, { id: "stock", label: "Update stock" }, { id: "delete", label: "Delete", danger: true }]} onAction=${act} /></section>`}
    <${ConfirmModal} open=${!!ask} tone=${ask && ask.what === "stock" ? "primary" : "danger"} title=${ask ? (ask.what === "stock" ? "Update stock: " : "Delete ") + ask.p.title + (ask.what === "stock" ? "" : "?") : ""} confirmLabel=${ask && ask.what === "stock" ? "Update stock" : "Delete product"} onConfirm=${confirm} onCancel=${() => setAsk(null)}>
      ${ask && (ask.what === "stock" ? html`<${TextField} id="stock-now" label="Units in stock" inputMode="numeric" value=${stock} error=${bad ? "Enter a whole number, 0 or more." : ""} hint=${ask.p.moq ? "One wholesale order needs " + num(ask.p.moq) + "." : ""} onChange=${e => setStock(e.target.value)} />` : "It leaves the store and every cart. This cannot be undone.")}<//>
  <//>`;
}
/* Shrinks an upload so that it can be kept with the sample data. */
const shrink = im => im.url.startsWith("data:") ? Promise.resolve(im) : new Promise(done => {
  const i = new Image();
  i.onload = () => { const k = Math.min(1, 480 / Math.max(i.width, i.height)), c = document.createElement("canvas"); c.width = i.width * k; c.height = i.height * k; const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height); done({ id: im.id, name: im.name, url: c.toDataURL("image/jpeg", .82) }); };
  i.onerror = () => done(im); i.src = im.url;
});
function ProductForm({ from, onSave, onCancel }) {
  const isNew = !from.id;
  const [v, setV] = useState({ title: from.title || "", cat: from.cat || CATS[0].id, desc: from.desc || "", price: isNew ? "" : String(from.price), compareAt: from.compareAt ? String(from.compareAt) : "", stock: isNew ? "" : String(from.stock), bulk: isNew || from.tiers.length > 0 });
  const [tiers, setTiers] = useState(from.tiers && from.tiers.length ? from.tiers.map(t => ({ min: String(t.min), price: String(t.price) })) : [{ min: "", price: "" }, { min: "", price: "" }]);
  const [images, setImages] = useState(from.images || []), [tried, setTried] = useState(false), form = useRef(null);
  const set = k => e => setV({ ...v, [k]: e.target.value });
  const setTier = (i, k) => e => setTiers(tiers.map((t, n) => n === i ? { ...t, [k]: e.target.value } : t));
  const list = v.bulk ? tiers.map(t => ({ min: Number(t.min), price: Number(t.price) })) : [];
  const price = Number(v.price), err = {};
  if (!v.title.trim()) err.title = "Enter a product name.";
  if (!(price > 0)) err.price = "Enter a price above $0.";
  if (v.compareAt && !(Number(v.compareAt) > price)) err.compareAt = "Enter a price above the retail price, or leave this empty.";
  if (!/^\d+$/.test(v.stock.trim())) err.stock = "Enter a whole number, 0 or more.";
  const bad = v.bulk && price > 0 ? tierProblem(price, list[0].min, list) : null, show = k => tried ? err[k] : undefined;
  const ok = !Object.keys(err).length && !bad;
  const first = list[0], from2 = !bad && first && first.min > 1 && price > 0 ? Math.floor(first.min * first.price / price) + 1 : 0;
  const good = list.filter((t, i) => t.min > 1 && t.price > 0 && (!bad || i < bad.row));
  const draft = { ...from, id: from.id || "p" + Date.now(), seller: ME, art: from.art || "cartons", title: v.title.trim(), cat: v.cat, desc: v.desc.trim(), price: price || 0, compareAt: Number(v.compareAt) || undefined, stock: Number(v.stock) || 0, tiers: good, moq: good.length ? good[0].min : null, rating: from.rating || 0, reviews: from.reviews || 0, specs: from.specs || [], images };
  delete draft.status;
  if (draft.badge === "Flash Sale" && !draft.compareAt) delete draft.badge;
  const submit = e => {
    e.preventDefault(); setTried(true);
    if (!ok) return setTimeout(() => { const b = form.current.querySelector("[aria-invalid=true]"); if (b) b.focus(); });
    Promise.all(images.map(shrink)).then(im => onSave({ ...draft, images: im }));
  };
  return html`<section><div className="title-row"><h1 className="section-h2">${isNew ? "Add product" : "Edit product"}</h1></div>
    <form className="split split--form" ref=${form} onSubmit=${submit} noValidate><div className="stack stack--lg">
      <div className="panel stack"><h2 className="card-title-h3">Product</h2><${TextField} id="p-title" label="Name" value=${v.title} error=${show("title")} onChange=${set("title")} />
        <${SelectField} id="p-cat" label="Category" value=${v.cat} onChange=${set("cat")} options=${CATS.map(c => ({ value: c.id, label: c.id }))} />
        <${TextField} id="p-desc" label="Description" optional multiline value=${v.desc} onChange=${set("desc")} /><${ImageDropzone} value=${images} onChange=${setImages} maxFiles=${4} /></div>
      <div className="panel stack"><h2 className="card-title-h3">Retail price and stock</h2><div className="three"><${TextField} id="p-price" label="Retail price" prefix="$" inputMode="decimal" value=${v.price} error=${show("price")} onChange=${set("price")} />
        <${TextField} id="p-was" label="Old price" optional prefix="$" inputMode="decimal" value=${v.compareAt} error=${show("compareAt")} onChange=${set("compareAt")} /><${TextField} id="p-stock" label="Units in stock" inputMode="numeric" value=${v.stock} error=${show("stock")} onChange=${set("stock")} /></div></div>
      <div className="panel stack"><h2 className="card-title-h3">Wholesale tiers</h2><label className="mk-check"><input id="p-bulk" type="checkbox" checked=${v.bulk} onChange=${e => setV({ ...v, bulk: e.target.checked })} /><span>Sell this product wholesale</span></label>
        ${v.bulk && html`<div className="tierform">${tiers.map((t, i) => { const e = tried && bad && bad.row === i ? bad.text : ""; const off = price > 0 && t.price > 0 && t.price < price ? Math.round((1 - t.price / price) * 100) : null;
            return html`<div key=${i} className="tierform__row"><${TextField} id=${"t-min-" + i} label=${i ? "From quantity" : "Minimum order (MOQ)"} inputMode="numeric" value=${t.min} error=${/quantity|minimum|above/.test(e) && !/price/.test(e) ? e : ""} onChange=${setTier(i, "min")} />
              <${TextField} id=${"t-price-" + i} label="Unit price" prefix="$" inputMode="decimal" value=${t.price} error=${/price/.test(e) ? e : ""} onChange=${setTier(i, "price")} />
              <span className="tierform__off mk-num">${off === null ? "" : off + "% below retail"}</span>
              <button type="button" className="mk-iconbtn" aria-label=${"Remove tier " + (i + 1)} disabled=${tiers.length === 1} onClick=${() => setTiers(tiers.filter((_, n) => n !== i))}><${Ico} name="trash-2" /></button></div>`; })}
          <div><${Button} variant="ghost" size="sm" disabled=${tiers.length >= 5} onClick=${() => setTiers(tiers.concat({ min: "", price: "" }))}><${Ico} name="plus" />Add tier<//></div></div>
          ${from2 > 1 && from2 < first.min && html`<div className="note"><${Ico} name="info" /><span>${num(from2)} to ${num(first.min - 1)} units at retail cost more than ${num(first.min)} at wholesale. The store tells buyers to order ${num(first.min)} instead.</span></div>`}`}</div>
      ${tried && !ok && html`<div className="note note--bad" role="alert"><${Ico} name="info" /><span>Fix the marked fields to save.</span></div>`}
      <div className="row"><${Button} type="submit" size="lg">${isNew ? "Add product" : "Save product"}<//><${Button} size="lg" variant="secondary" onClick=${onCancel}>Cancel<//></div>
    </div><aside className="formview"><b>How buyers see it</b><${Card} p=${draft} still /></aside></form></section>`;
}
