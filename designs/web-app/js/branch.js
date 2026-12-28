/* Branch restock orders and contact messages, shared by both dashboards. */

/* ---------- Sample data ---------- */
const RESTOCKS = [
  { id: "RS-107", branch: "amara", date: "2026-12-26", items: [{ id: "charger", title: "65 W USB-C wall charger", qty: 200 }], note: "We have none left.", status: "Pending" },
  { id: "RS-106", branch: "priya", date: "2026-12-24", items: [{ id: "tee", title: "Heavy cotton T-shirt, unisex", qty: 1000 }, { id: "cap", title: "Six-panel cotton cap", qty: 288 }], note: "", status: "Pending" },
  { id: "RS-105", branch: "amara", date: "2026-12-22", items: [{ id: "backpack", title: "Water-resistant commuter backpack, 22 L", qty: 120 }], note: "Below the minimum order.", status: "Approved" },
  { id: "RS-104", branch: "jonas", date: "2026-12-20", items: [{ id: "lamp", title: "Adjustable desk lamp", qty: 96 }], note: "", status: "Approved" },
  { id: "RS-103", branch: "amara", date: "2026-12-09", items: [{ id: "tote", title: "Printed cotton tote bag", qty: 2000 }], note: "", status: "Fulfilled" }
];
/* branch = who the Super Admin assigned the message to, or null. */
const MESSAGES = [
  { id: "m6", date: "2026-12-27", from: "T. Moreau", email: "t.moreau@mail.example", topic: "A retail order", branch: "amara", text: "Do the ear pads come in brown? I would like to order two pairs before the weekend.", log: [{ sys: true, date: "2026-12-27", text: "Super Admin assigned this to Northline Goods." }] },
  { id: "m5", date: "2026-12-27", from: "Brightside Cafés", email: "orders@brightside.example", topic: "A wholesale order", branch: null, text: "We are opening three more cafés in March and need mugs, jars and tote bags. Who can help us plan one delivery?", log: [] },
  { id: "m4", date: "2026-12-26", from: "Oakline Interiors", email: "buying@oakline.example", topic: "A wholesale order", branch: "jonas", text: "Can you hold 40 task chairs until our transfer clears on Monday?", log: [{ sys: true, date: "2026-12-26", text: "Super Admin assigned this to Harbor Supply." }, { by: "Harbor Supply", date: "2026-12-26", text: "Yes. We will hold 40 chairs until Tuesday evening." }] },
  { id: "m3", date: "2026-12-24", from: "S. Whitfield", email: "s.whitfield@mail.example", topic: "A delivery", branch: "amara", text: "My parcel shows as delivered but it is not here. Can someone check with the driver?", log: [{ sys: true, date: "2026-12-24", text: "Super Admin assigned this to Northline Goods." }] },
  { id: "m2", date: "2026-12-23", from: "Union Print Shop", email: "hello@unionprint.example", topic: "A wholesale order", branch: "priya", text: "Do the blank T-shirts come in tall sizes?", log: [{ sys: true, date: "2026-12-23", text: "Super Admin assigned this to Kiln & Loom." }] }
];
const branchName = (S, id) => (S.admins.find(a => a.id === id) || {}).store || "Removed branch";
/* A branch sees only the messages assigned to it now. */
const inboxFor = (S, me) => S.msgs.filter(m => m.branch === me);
const replied = m => m.log.some(l => !l.sys);
const msgState = m => replied(m) ? ["success", "Replied"] : m.branch ? ["neutral", "Assigned"] : ["warning", "Unassigned"];
const waiting = list => list.filter(m => !replied(m)).length;
const RestockBadge = ({ status }) => status === "Pending" ? html`<${Badge} status="Pending" />` : html`<${Badge} tone=${status === "Fulfilled" ? "success" : "neutral"}>${status}<//>`;
const ORDER_FILTER = [{ key: "status", label: "Status", options: ["Pending", "Approved", "Fulfilled"], allLabel: "All statuses" }];
const orderRows = list => list.map(o => ({ ...o, what: o.items.map(i => num(i.qty) + " × " + i.title).join(", "), units: o.items.reduce((a, i) => a + i.qty, 0) }));
const ORDER_COLS = [{ key: "id", label: "Request" }, { key: "date", label: "Date", render: r => day(r.date) }, { key: "what", label: "Products", sortable: false, render: r => html`<span className="cellw">${r.items.map(i => html`<span key=${i.id}>${num(i.qty)} × ${i.title}</span>`)}${r.note && html`<small>${r.note}</small>`}</span>` },
  { key: "units", label: "Units", numeric: true, render: r => num(r.units) }, { key: "status", label: "Status", render: r => html`<${RestockBadge} status=${r.status} />` }];

/* ---------- Branch: submit a request and see the history ---------- */
function BranchOrders({ me, mine }) {
  const { S, up, toast } = useApp();
  const blank = [{ id: "", qty: "" }], [rows, setRows] = useState(blank), [note, setNote] = useState(""), [tried, setTried] = useState(false);
  const history = S.restocks.filter(o => o.branch === me.id);
  const set = (i, k) => e => setRows(rows.map((r, n) => n === i ? { ...r, [k]: e.target.value } : r));
  const wrong = r => ({ id: !r.id ? "Choose a product." : rows.filter(x => x.id === r.id).length > 1 ? "This product is listed twice." : "", qty: !/^\d+$/.test(r.qty.trim()) || Number(r.qty) < 1 ? "Enter 1 unit or more." : "" });
  const options = [{ value: "", label: "Choose a product" }].concat(mine.map(p => ({ value: p.id, label: p.title + " (" + num(p.stock) + " left)" })));
  const send = e => {
    e.preventDefault(); setTried(true);
    if (rows.some(r => wrong(r).id || wrong(r).qty)) return;
    up(s => ({ restocks: [{ id: "RS-" + (Math.max(100, ...s.restocks.map(o => Number(o.id.slice(3)))) + 1), branch: me.id, date: today(), items: rows.map(r => ({ id: r.id, title: mine.find(p => p.id === r.id).title, qty: Number(r.qty) })), note: note.trim(), status: "Pending" }].concat(s.restocks) }));
    setRows(blank); setNote(""); setTried(false); toast("Restock request sent to the Super Admin.");
  };
  return html`<section><h1 className="section-h2">Branch Orders</h1>
    <form className="panel stack" onSubmit=${send} noValidate><h2 className="card-title-h3">New restock request</h2>
      ${rows.map((r, i) => html`<div key=${i} className="reorder"><${SelectField} id=${"re-product-" + i} label="Product" value=${r.id} error=${tried ? wrong(r).id : ""} onChange=${set(i, "id")} options=${options} />
        <${TextField} id=${"re-qty-" + i} label="Units" inputMode="numeric" value=${r.qty} error=${tried ? wrong(r).qty : ""} onChange=${set(i, "qty")} />
        <button type="button" className="mk-iconbtn" aria-label=${"Remove product " + (i + 1)} disabled=${rows.length === 1} onClick=${() => setRows(rows.filter((_, n) => n !== i))}><${Ico} name="trash-2" /></button></div>`)}
      <div><${Button} variant="ghost" size="sm" disabled=${rows.length >= mine.length} onClick=${() => setRows(rows.concat(blank))}><${Ico} name="plus" />Add another product<//></div>
      <${TextField} id="re-note" label="Note for the Super Admin" optional value=${note} onChange=${e => setNote(e.target.value)} />
      <div><${Button} type="submit" disabled=${!mine.length}>Send request<//></div></form>
    <h2 className="card-title-h3">Order history</h2>
    <${DataTable} caption="Branch order history" searchLabel="Search requests" rows=${orderRows(history)} columns=${ORDER_COLS} filters=${ORDER_FILTER} emptyText="Requests you send appear here." /></section>`;
}

/* ---------- Super Admin: move requests along. Fulfilling one adds the units to the branch's stock. ---------- */
function RestockAdmin() {
  const { S, up, toast } = useApp();
  const rows = orderRows(S.restocks).map(o => ({ ...o, store: branchName(S, o.branch) }));
  const act = (what, o) => {
    const status = what === "approve" ? "Approved" : "Fulfilled";
    up(s => ({ restocks: s.restocks.map(x => x.id === o.id ? { ...x, status } : x), products: what === "approve" ? s.products : s.products.map(p => { const i = o.items.find(y => y.id === p.id); return i ? { ...p, stock: p.stock + i.qty } : p; }) }));
    toast(o.id + (what === "approve" ? " is approved." : " is fulfilled. " + units(o.units) + " added to " + o.store + "."));
  };
  return html`<${DataTable} caption="Restock orders from every branch" searchLabel="Search branches and products" rows=${rows} pageSize=${8} columns=${[ORDER_COLS[0], { key: "store", label: "Branch" }].concat(ORDER_COLS.slice(1))} filters=${ORDER_FILTER}
    actions=${[{ id: "approve", label: "Approve", when: r => r.status === "Pending" }, { id: "fulfill", label: "Mark as Fulfilled", when: r => r.status === "Approved" }]} onAction=${act} />`;
}

/* ---------- Messages. Without `me` this is the Super Admin inbox: every message, plus assignment. ---------- */
function Inbox({ me }) {
  const { S, up, toast } = useApp();
  const [show, setShow] = useState("all"), [sel, setSel] = useState(null), [text, setText] = useState(""), [err, setErr] = useState("");
  const all = me ? inboxFor(S, me.id) : S.msgs;
  const list = all.filter(m => show === "all" || (show === "open" ? !replied(m) : !m.branch));
  const cur = list.find(m => m.id === sel) || list[0], by = me ? me.store : "Super Admin";
  const open = id => { setSel(id); setText(""); setErr(""); };
  const change = fn => up(s => ({ msgs: s.msgs.map(m => m.id === cur.id ? fn(m) : m) }));
  const assign = id => change(m => ({ ...m, branch: id || null, log: m.log.concat({ sys: true, date: today(), text: id ? "Super Admin assigned this to " + branchName(S, id) + "." : "Super Admin removed the assignment." }) }));
  const reply = e => {
    e.preventDefault();
    if (!text.trim()) return setErr("Write a reply first.");
    setSel(cur.id); change(m => ({ ...m, log: m.log.concat({ by, date: today(), text: text.trim() }) }));
    setText(""); setErr(""); toast("Reply saved. This preview does not email it.");
  };
  const tabs = [["all", "All (" + all.length + ")"], ["open", "No reply (" + waiting(all) + ")"]].concat(me ? [] : [["free", "Unassigned (" + all.filter(m => !m.branch).length + ")"]]);
  return html`<div className="stack"><div><${Segmented} label="Show messages" options=${tabs} value=${show} onChange=${v => { setShow(v); open(null); }} /></div>
    ${!cur ? html`<div className="empty panel"><b>No messages here</b><span>${me ? "Messages that the Super Admin assigns to your branch appear here." : "Messages from the Contact page appear here."}</span></div>` : html`<div className=${"inbox panel" + (sel ? " inbox--open" : "")}>
      <ul className="inbox__list">${list.map(m => { const st = msgState(m); return html`<li key=${m.id}><button type="button" aria-current=${m.id === cur.id ? "true" : undefined} onClick=${() => open(m.id)}>
        <span className="inbox__top"><b>${m.from}</b><small>${day(m.date)}</small></span><span className="inbox__cut">${m.text}</span><span className="row"><${Badge} tone=${st[0]}>${st[1]}<//>${!me && m.branch && html`<small>${branchName(S, m.branch)}</small>`}</span></button></li>`; })}</ul>
      <article className="inbox__msg stack"><div className="inbox__back"><${Button} variant="ghost" size="sm" onClick=${() => open(null)}><${Ico} name="chevron-left" />All messages<//></div>
        <div><h2 className="card-title-h3">${cur.topic}</h2><p className="muted">${cur.from}, ${cur.email}, ${day(cur.date)}</p></div>
        ${!me && html`<${SelectField} id="msg-assign" label="Assigned to" value=${cur.branch || ""} onChange=${e => assign(e.target.value)} options=${[{ value: "", label: "Not assigned" }].concat(S.admins.filter(a => a.status === "Active" || a.id === cur.branch).map(a => ({ value: a.id, label: a.store + ", " + a.name })))} />`}
        <p className="inbox__text">${cur.text}</p>
        ${cur.log.map((l, i) => l.sys ? html`<p key=${i} className="muted">${day(l.date)}: ${l.text}</p>` : html`<div key=${i} className="reply"><span className="inbox__top"><b>${l.by}</b><small>${day(l.date)}</small></span><p>${l.text}</p></div>`)}
        <form className="stack" onSubmit=${reply} noValidate><${TextField} id="msg-reply" label=${"Reply as " + by} multiline value=${text} error=${err} onChange=${e => setText(e.target.value)} /><div><${Button} type="submit">Send reply<//></div></form>
      </article></div>`}</div>`;
}
