/* @ds-bundle: {"format":4,"namespace":"Marketplace","components":[{"name":"Button"},{"name":"Badge"},{"name":"StarRating"},{"name":"ProductCard"},{"name":"FilterPill"},{"name":"PriceRange"},{"name":"FilterSidebar"},{"name":"DataTable"},{"name":"KpiCard"},{"name":"TextField"},{"name":"SelectField"},{"name":"ImageDropzone"},{"name":"ConfirmModal"}]} */
(function () {
  "use strict";
  var React = window.React;
  var h = React.createElement;
  var useState = React.useState, useRef = React.useRef, useEffect = React.useEffect, useId = React.useId, useMemo = React.useMemo;

  function cx() { return Array.prototype.filter.call(arguments, Boolean).join(" "); }

  // Use the value the parent passes, or keep our own when it passes none.
  function useValue(value, initial, onChange) {
    var own = useState(initial);
    var current = value === undefined ? own[0] : value;
    return [current, function (next) {
      if (value === undefined) own[1](next);
      if (onChange) onChange(next);
    }];
  }

  // Lucide 0.468.0, ISC licence. Each entry is [tag, attributes].
  var ICONS = {
    "star": [["path",{"d":"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"}]],
    "chevron-down": [["path",{"d":"m6 9 6 6 6-6"}]],
    "chevrons-up-down": [["path",{"d":"m7 15 5 5 5-5"}],["path",{"d":"m7 9 5-5 5 5"}]],
    "arrow-up": [["path",{"d":"m5 12 7-7 7 7"}],["path",{"d":"M12 19V5"}]],
    "arrow-down": [["path",{"d":"M12 5v14"}],["path",{"d":"m19 12-7 7-7-7"}]],
    "search": [["circle",{"cx":"11","cy":"11","r":"8"}],["path",{"d":"m21 21-4.3-4.3"}]],
    "ellipsis-vertical": [["circle",{"cx":"12","cy":"12","r":"1"}],["circle",{"cx":"12","cy":"5","r":"1"}],["circle",{"cx":"12","cy":"19","r":"1"}]],
    "x": [["path",{"d":"M18 6 6 18"}],["path",{"d":"m6 6 12 12"}]],
    "image-plus": [["path",{"d":"M16 5h6"}],["path",{"d":"M19 2v6"}],["path",{"d":"M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5"}],["path",{"d":"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"}],["circle",{"cx":"9","cy":"9","r":"2"}]],
    "check": [["path",{"d":"M20 6 9 17l-5-5"}]],
    "shopping-cart": [["circle",{"cx":"8","cy":"21","r":"1"}],["circle",{"cx":"19","cy":"21","r":"1"}],["path",{"d":"M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"}]],
    "eye": [["path",{"d":"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"}],["circle",{"cx":"12","cy":"12","r":"3"}]],
    "trending-up": [["polyline",{"points":"22 7 13.5 15.5 8.5 10.5 2 17"}],["polyline",{"points":"16 7 22 7 22 13"}]],
    "trending-down": [["polyline",{"points":"22 17 13.5 8.5 8.5 13.5 2 7"}],["polyline",{"points":"16 17 22 17 22 11"}]],
    "triangle-alert": [["path",{"d":"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"}],["path",{"d":"M12 9v4"}],["path",{"d":"M12 17h.01"}]],
    "dollar-sign": [["line",{"x1":"12","x2":"12","y1":"2","y2":"22"}],["path",{"d":"M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"}]],
    "package": [["path",{"d":"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"}],["path",{"d":"M12 22V12"}],["path",{"d":"m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7"}],["path",{"d":"m7.5 4.27 9 5.15"}]],
    "users": [["path",{"d":"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"}],["circle",{"cx":"9","cy":"7","r":"4"}],["path",{"d":"M22 21v-2a4 4 0 0 0-3-3.87"}],["path",{"d":"M16 3.13a4 4 0 0 1 0 7.75"}]]
  };

  function Icon(props) {
    return h("svg", { className: "mk-icon", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true },
      (ICONS[props.name] || []).map(function (part, i) { return h(part[0], Object.assign({ key: i }, part[1])); }));
  }

  function formatMoney(value, currency, locale) {
    return new Intl.NumberFormat(locale || "en-US", { style: "currency", currency: currency || "USD" }).format(value);
  }

  /* ---------- Button ---------- */
  function Button(props) {
    var variant = props.variant || "primary", size = props.size || "md", loading = !!props.loading;
    var rest = Object.assign({}, props);
    ["variant", "size", "loading", "icon", "fullWidth", "children", "className"].forEach(function (k) { delete rest[k]; });
    return h("button", Object.assign({ type: "button" }, rest, {
      className: cx("mk mk-btn", "mk-btn--" + variant, "mk-btn--" + size, props.fullWidth && "mk-btn--full", props.className),
      // Stays focusable while loading, so keyboard users keep their place.
      "aria-disabled": loading || undefined, "aria-busy": loading || undefined,
      onClick: function (e) { if (loading) { e.preventDefault(); return; } if (props.onClick) props.onClick(e); }
    }), loading ? h("span", { className: "mk-spin", "aria-hidden": true }) : props.icon && h(Icon, { name: props.icon }), props.children);
  }

  /* ---------- Badge ---------- */
  var STATUS = {
    "In Stock": "success", "Paid": "success", "Active": "success",
    "Pending": "warning", "Low Stock": "warning",
    "Out of Stock": "danger", "Suspended": "danger",
    "Top Seller": "accent", "Flash Sale": "accent"
  };
  function Badge(props) {
    var tone = props.tone || STATUS[props.status] || "neutral";
    var dot = props.status && tone !== "accent" && tone !== "neutral";
    return h("span", { className: "mk mk-badge mk-badge--" + tone }, dot && h("i", { "aria-hidden": true }), props.status || props.children);
  }

  /* ---------- StarRating ---------- */
  function StarRating(props) {
    var row = function () { return [0, 1, 2, 3, 4].map(function (i) { return h(Icon, { key: i, name: "star" }); }); };
    var value = Math.max(0, Math.min(5, props.value || 0));
    if (!props.count) return h("span", { className: "mk mk-rating" }, "No reviews yet");
    var count = props.count.toLocaleString(props.locale || "en-US");
    return h("span", { className: "mk mk-rating mk-num" },
      h("span", { className: "mk-sr" }, "Rated " + value.toFixed(1) + " out of 5 from " + count + " reviews"),
      h("span", { className: "mk-stars", "aria-hidden": true }, row(), h("span", { style: { width: value / 5 * 100 + "%" } }, row())),
      h("b", { "aria-hidden": true }, value.toFixed(1)), h("span", { "aria-hidden": true }, "(" + count + ")"));
  }

  /* ---------- ProductCard ---------- */
  function ProductCard(props) {
    var soldOut = props.stock === "Out of Stock";
    var action = props.action || "cart";
    var money = function (v) { return formatMoney(v, props.currency, props.locale); };
    var onSale = props.compareAt > props.price;
    return h("article", { className: cx("mk mk-product", props.density === "comfortable" && "mk-product--comfortable") },
      h("div", { className: cx("mk-product__media", props.ratio === "4:3" && "mk-product__media--43") },
        props.image && h("img", { src: props.image, alt: props.imageAlt || "", loading: "lazy" }),
        props.badge && h(Badge, { status: props.badge })),
      h("div", { className: "mk-product__body" },
        props.category && h("span", { className: "mk-product__cat" }, props.category),
        h("h3", { className: "mk-product__title", title: props.title }, props.href ? h("a", { href: props.href }, props.title) : props.title),
        h(StarRating, { value: props.rating, count: props.reviews, locale: props.locale }),
        h("div", { className: "mk-product__price mk-num" },
          onSale && h("span", { className: "mk-sr" }, "Now"), money(props.price),
          onSale && h("s", null, h("span", { className: "mk-sr" }, "Was "), money(props.compareAt))),
        props.stock && h("div", { className: "mk-product__stock" }, h(Badge, { status: props.stock })),
        action === "cart"
          ? h(Button, { icon: soldOut ? undefined : "shopping-cart", fullWidth: true, size: "sm", disabled: soldOut, loading: props.adding, onClick: props.onAddToCart, "aria-label": (soldOut ? "Out of Stock: " : "Add to Cart: ") + props.title }, soldOut ? "Out of Stock" : "Add to Cart")
          : h(Button, { variant: "secondary", icon: "eye", fullWidth: true, size: "sm", onClick: props.onQuickView, "aria-label": "Quick View: " + props.title }, "Quick View")));
  }

  /* ---------- Filters ---------- */
  function FilterPill(props) {
    var state = useValue(props.active, !!props.defaultActive, props.onChange);
    return h("button", { type: "button", className: "mk mk-pill", "aria-pressed": state[0], onClick: function () { state[1](!state[0]); } },
      state[0] && h(Icon, { name: "check" }), props.label,
      props.count !== undefined && h("small", { className: "mk-num" }, props.count.toLocaleString(props.locale || "en-US")));
  }

  function PriceRange(props) {
    var min = props.min || 0, max = props.max, step = props.step || 1;
    var state = useValue(props.value, [min, max], props.onChange);
    var lo = state[0][0], hi = state[0][1];
    var draft = useState(null); // {i, text}: what is being typed, before it is a valid price
    var symbol = formatMoney(0, props.currency, props.locale).replace(/[\d.,\s]/g, "");
    var set = function (i, v) {
      if (isNaN(v)) return;
      state[1](i ? [lo, Math.min(max, Math.max(v, lo))] : [Math.max(min, Math.min(v, hi)), hi]);
    };
    var commit = function (i) {
      if (draft[0] && draft[0].i === i && draft[0].text !== "") set(i, Number(draft[0].text));
      draft[1](null);
    };
    var pct = function (v) { return max === min ? 0 : (v - min) / (max - min); };
    // The thumb is 20px wide, so its centre runs from 10px to 100% - 10px.
    var at = function (v) { return "calc(10px + (100% - 20px) * " + pct(v) + ")"; };
    var names = ["Minimum price", "Maximum price"];
    return h("div", { className: "mk mk-range" },
      h("div", { className: "mk-range__track" },
        h("div", { className: "mk-range__fill", style: { left: at(lo), width: "calc((100% - 20px) * " + (pct(hi) - pct(lo)) + ")" } }),
        [lo, hi].map(function (v, i) {
          return h("input", { key: i, type: "range", min: min, max: max, step: step, value: v, "aria-label": names[i], "aria-valuetext": formatMoney(v, props.currency, props.locale),
            // Where both thumbs meet at the top end, the lower one must stay reachable.
            style: { zIndex: i === 0 && pct(lo) > 0.5 ? 2 : 1 }, onChange: function (e) { set(i, Number(e.target.value)); } });
        })),
      h("div", { className: "mk-range__boxes" }, [lo, hi].map(function (v, i) {
        return h("div", { key: i, className: "mk-control mk-control--sm" }, symbol,
          h("input", { type: "number", inputMode: "decimal", "aria-label": names[i], min: min, max: max, step: step,
            value: draft[0] && draft[0].i === i ? draft[0].text : v,
            onChange: function (e) { draft[1]({ i: i, text: e.target.value }); },
            onBlur: function () { commit(i); }, onKeyDown: function (e) { if (e.key === "Enter") commit(i); } }));
      })));
  }

  function FilterSidebar(props) {
    var groups = props.groups || [];
    var state = useValue(props.value, props.defaultValue || {}, props.onChange);
    var value = state[0], price = props.price;
    var toggle = function (id, v) {
      var list = value[id] || [], next = Object.assign({}, value);
      next[id] = list.indexOf(v) < 0 ? list.concat(v) : list.filter(function (x) { return x !== v; });
      state[1](next);
    };
    var used = groups.some(function (g) { return (value[g.id] || []).length; }) || (price && value.price && (value.price[0] > (price.min || 0) || value.price[1] < price.max));
    return h("section", { className: "mk mk-filters", "aria-label": props.title || "Filters" },
      h("div", { className: "mk-filters__head" }, h("h2", null, props.title || "Filters"),
        used && h(Button, { variant: "ghost", size: "sm", onClick: function () { state[1]({}); } }, "Clear all")),
      groups.map(function (g) {
        return h("fieldset", { key: g.id }, h("legend", null, g.label), h("div", null, g.options.map(function (o) {
          return h("label", { key: o.value, className: "mk-check" },
            h("input", { type: "checkbox", checked: (value[g.id] || []).indexOf(o.value) >= 0, onChange: function () { toggle(g.id, o.value); } }),
            h("span", null, o.label), o.count !== undefined && h("small", { className: "mk-num" }, o.count.toLocaleString(props.locale || "en-US")));
        })));
      }),
      price && h("fieldset", null, h("legend", null, price.label || "Price"),
        h(PriceRange, { min: price.min, max: price.max, step: price.step, currency: props.currency, locale: props.locale,
          value: value.price || [price.min || 0, price.max], onChange: function (v) { state[1](Object.assign({}, value, { price: v })); } })));
  }

  /* ---------- Fields ---------- */
  function Field(props) {
    return h("div", { className: "mk mk-field" },
      h("label", { htmlFor: props.id }, props.label, props.optional && h("small", null, " (optional)")),
      props.children,
      props.error ? h("div", { className: "mk-error", id: props.id + "-note" }, h(Icon, { name: "triangle-alert" }), props.error)
        : props.hint && h("div", { className: "mk-hint", id: props.id + "-note" }, props.hint));
  }
  function fieldProps(props, id) {
    var rest = Object.assign({}, props);
    ["label", "hint", "error", "optional", "prefix", "multiline", "options", "placeholderOption"].forEach(function (k) { delete rest[k]; });
    return Object.assign(rest, { id: id, "aria-invalid": props.error ? true : undefined, "aria-describedby": props.error || props.hint ? id + "-note" : undefined });
  }
  function TextField(props) {
    var auto = useId(), id = props.id || auto;
    return h(Field, Object.assign({}, props, { id: id }),
      h("div", { className: cx("mk-control", props.multiline && "mk-control--area"), "data-invalid": props.error ? "" : undefined, "data-disabled": props.disabled ? "" : undefined },
        props.prefix, h(props.multiline ? "textarea" : "input", Object.assign(props.multiline ? { rows: 3 } : { type: "text" }, fieldProps(props, id)))));
  }
  function SelectField(props) {
    var auto = useId(), id = props.id || auto;
    var rest = fieldProps(props, id);
    if (props.placeholderOption && rest.value === undefined && rest.defaultValue === undefined) rest.defaultValue = "";
    return h(Field, Object.assign({}, props, { id: id }),
      h("div", { className: "mk-control", "data-invalid": props.error ? "" : undefined, "data-disabled": props.disabled ? "" : undefined },
        h("select", rest,
          props.placeholderOption && h("option", { value: "", disabled: true }, props.placeholderOption),
          props.options.map(function (o) { return h("option", { key: o.value, value: o.value }, o.label); })),
        h(Icon, { name: "chevron-down" })));
  }

  /* ---------- ImageDropzone ---------- */
  function ImageDropzone(props) {
    var max = props.maxFiles || 8, maxMB = props.maxSizeMB || 5;
    var accept = props.accept || ["image/jpeg", "image/png", "image/webp"];
    var types = accept.map(function (t) { return t.split("/")[1].toUpperCase().replace("JPEG", "JPG"); }).join(", ");
    var state = useValue(props.value, props.defaultValue || [], props.onChange);
    var images = state[0], errors = useState([]), over = useState(false), id = useId();
    var made = useRef([]);
    useEffect(function () { return function () { made.current.forEach(function (u) { URL.revokeObjectURL(u); }); }; }, []);
    var full = images.length >= max;
    var add = function (files) {
      var bad = [], good = [];
      Array.prototype.forEach.call(files, function (f) {
        if (accept.indexOf(f.type) < 0) bad.push(f.name + " is not a " + types + " file.");
        else if (f.size > maxMB * 1048576) bad.push(f.name + " is over " + maxMB + " MB.");
        else if (images.length + good.length >= max) bad.push(f.name + " was not added. The limit is " + max + " images.");
        else {
          var url = URL.createObjectURL(f);
          made.current.push(url);
          good.push({ id: url, name: f.name, url: url, file: f });
        }
      });
      errors[1](bad);
      if (good.length) state[1](images.concat(good));
    };
    return h("div", { className: "mk mk-field" },
      h("label", { htmlFor: id }, props.label || "Product images"),
      h("label", { className: "mk-drop", "data-over": over[0] ? "" : undefined, "data-full": full ? "" : undefined,
        onDragOver: function (e) { e.preventDefault(); if (!full) over[1](true); },
        onDragLeave: function () { over[1](false); },
        onDrop: function (e) { e.preventDefault(); over[1](false); add(e.dataTransfer.files); } },
        h("input", { id: id, className: "mk-sr", type: "file", multiple: true, accept: accept.join(","), disabled: full, "aria-describedby": id + "-note",
          onChange: function (e) { add(e.target.files); e.target.value = ""; } }),
        h(Icon, { name: "image-plus" }),
        h("span", null, full ? "Image limit reached. Remove one to add another." : h("b", null, "Drop images here or ", h("u", null, "browse"))),
        h("span", { className: "mk-hint mk-num", id: id + "-note" }, types + ", up to " + maxMB + " MB each. " + images.length + " of " + max + " added.")),
      h("div", { role: "status" }, errors[0].map(function (t) { return h("div", { key: t, className: "mk-error" }, h(Icon, { name: "triangle-alert" }), t); })),
      images.length > 0 && h("ul", { className: "mk-thumbs" }, images.map(function (im, i) {
        return h("li", { key: im.id }, h("img", { src: im.url, alt: im.name }),
          h("button", { type: "button", className: "mk-iconbtn", "aria-label": "Remove " + im.name, onClick: function () { errors[1]([]); state[1](images.filter(function (x) { return x !== im; })); } }, h(Icon, { name: "x" })),
          i === 0 ? h("span", { className: "mk-thumbs__main" }, "Main")
            : h("button", { type: "button", className: "mk-thumbs__set", "aria-label": "Make " + im.name + " the main image", onClick: function () { state[1]([im].concat(images.filter(function (x) { return x !== im; }))); } }, "Make main"));
      })));
  }

  /* ---------- ConfirmModal ---------- */
  function ConfirmModal(props) {
    var ref = useRef(null), id = useId(), tone = props.tone || "danger";
    useEffect(function () {
      var d = ref.current;
      if (props.inline || !d) return;
      if (props.open && !d.open) d.showModal();
      if (!props.open && d.open) d.close();
    }, [props.open, props.inline]);
    var cancel = function () { if (!props.loading && props.onCancel) props.onCancel(); };
    return h("dialog", { ref: ref, open: props.inline || undefined, className: cx("mk mk-modal", props.inline && "mk-modal--inline"), style: props.inline ? { position: "static" } : undefined,
      "aria-labelledby": id, "aria-describedby": id + "-text",
      onCancel: function (e) { e.preventDefault(); cancel(); },
      onClick: function (e) { if (!props.inline && e.target === ref.current) {
        var r = ref.current.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) cancel();
      } } },
      h("h2", { id: id }, props.title),
      h("div", { className: "mk-modal__text", id: id + "-text" }, props.children),
      h("div", { className: "mk-modal__foot" },
        // First in the tab order, so the dialog opens with the safe choice focused.
        h(Button, { variant: "secondary", disabled: props.loading, onClick: cancel }, props.cancelLabel || "Cancel"),
        h(Button, { variant: tone, loading: props.loading, onClick: props.onConfirm }, props.confirmLabel || "Delete")));
  }

  /* ---------- KpiCard ---------- */
  function KpiCard(props) {
    var t = props.trend, badge = null;
    if (t !== undefined && t !== null) {
      var good = t === 0 ? null : (t > 0) === (props.goodWhen !== "down");
      var text = (t > 0 ? "+" : t < 0 ? "\u2212" : "") + Math.abs(t).toFixed(1) + "%";
      badge = h(Badge, { tone: good === null ? "neutral" : good ? "success" : "danger" }, t !== 0 && h(Icon, { name: t > 0 ? "trending-up" : "trending-down" }), text);
    }
    return h("div", { className: "mk mk-kpi" },
      h("div", { className: "mk-kpi__head" }, props.icon && h("span", null, h(Icon, { name: props.icon })), props.title),
      h("div", { className: "mk-kpi__value mk-num" }, props.value),
      (badge || props.note) && h("div", { className: "mk-kpi__foot mk-num" }, badge, props.note));
  }

  /* ---------- DataTable ---------- */
  function RowMenu(props) {
    var pos = useState(null), btn = useRef(null), menu = useRef(null);
    var close = function (refocus) { pos[1](null); if (refocus && btn.current) btn.current.focus(); };
    var toggle = function () {
      if (pos[0]) return close();
      var r = btn.current.getBoundingClientRect(), tall = props.actions.length * 44 + 10;
      // Fixed to the window, so the table's own scroll area can't cut it off.
      pos[1]({ right: document.documentElement.clientWidth - r.right, top: r.bottom + 4 + tall > window.innerHeight ? Math.max(4, r.top - 4 - tall) : r.bottom + 4 });
    };
    useEffect(function () {
      if (!pos[0]) return;
      menu.current.querySelector("button").focus({ preventScroll: true });
      var away = function (e) { if (!menu.current.contains(e.target) && !btn.current.contains(e.target)) close(); };
      var moved = function () { close(); };
      document.addEventListener("pointerdown", away);
      window.addEventListener("scroll", moved, true);
      window.addEventListener("resize", moved);
      return function () {
        document.removeEventListener("pointerdown", away);
        window.removeEventListener("scroll", moved, true);
        window.removeEventListener("resize", moved);
      };
    }, [pos[0]]);
    var keys = function (e) {
      var items = Array.prototype.slice.call(menu.current.querySelectorAll("button")), i = items.indexOf(document.activeElement);
      var to = { ArrowDown: (i + 1) % items.length, ArrowUp: (i - 1 + items.length) % items.length, Home: 0, End: items.length - 1 }[e.key];
      if (to !== undefined) { e.preventDefault(); items[to].focus(); }
      if (e.key === "Escape") { e.stopPropagation(); close(true); }
      if (e.key === "Tab") close();
    };
    return h(React.Fragment, null,
      h("button", { ref: btn, type: "button", className: "mk-iconbtn", "aria-haspopup": "menu", "aria-expanded": !!pos[0], "aria-label": "Actions for " + props.name, onClick: toggle }, h(Icon, { name: "ellipsis-vertical" })),
      pos[0] && h("div", { ref: menu, className: "mk-menu", role: "menu", style: pos[0], onKeyDown: keys }, props.actions.map(function (a) {
        return h("button", { key: a.id, type: "button", role: "menuitem", tabIndex: -1, "data-danger": a.danger ? "" : undefined, onClick: function () { close(true); props.onAction(a.id, props.row); } }, a.label);
      })));
  }

  function DataTable(props) {
    var columns = props.columns, rows = props.rows, size = props.pageSize || 10, rowKey = props.rowKey || "id";
    var query = useState(""), picks = useState({}), sort = useState(props.defaultSort || null), page = useState(0);
    var filters = props.filters || [], actions = props.actions || [];
    var shown = useMemo(function () {
      var q = query[0].trim().toLowerCase();
      var out = rows.filter(function (r) {
        return filters.every(function (f) { return !picks[0][f.key] || r[f.key] === picks[0][f.key]; }) &&
          (!q || columns.some(function (c) { return String(r[c.key] === undefined || r[c.key] === null ? "" : r[c.key]).toLowerCase().indexOf(q) >= 0; }));
      });
      if (sort[0]) {
        var k = sort[0].key, dir = sort[0].dir === "desc" ? -1 : 1;
        out = out.slice().sort(function (a, b) {
          var x = a[k], y = b[k];
          if (x === y) return 0;
          if (x === null || x === undefined) return 1;
          if (y === null || y === undefined) return -1;
          return dir * (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true }));
        });
      }
      return out;
    }, [rows, columns, props.filters, query[0], picks[0], sort[0]]);
    var pages = Math.max(1, Math.ceil(shown.length / size)), at = Math.min(page[0], pages - 1);
    var visible = shown.slice(at * size, at * size + size);
    var narrowed = query[0].trim() || Object.keys(picks[0]).some(function (k) { return picks[0][k]; });
    var reset = function () { query[1](""); picks[1]({}); page[1](0); };
    var sortBy = function (key) { sort[1](sort[0] && sort[0].key === key ? { key: key, dir: sort[0].dir === "asc" ? "desc" : "asc" } : { key: key, dir: "asc" }); page[1](0); };
    return h("div", { className: "mk mk-table" },
      h("div", { className: "mk-table__bar" },
        h("div", { className: "mk-control mk-control--sm mk-table__search" }, h(Icon, { name: "search" }),
          h("input", { type: "search", "aria-label": props.searchLabel || "Search", placeholder: props.searchLabel || "Search", value: query[0], onChange: function (e) { query[1](e.target.value); page[1](0); } })),
        filters.map(function (f) {
          return h("div", { key: f.key, className: "mk-control mk-control--sm" },
            h("select", { "aria-label": f.label, value: picks[0][f.key] || "", onChange: function (e) { var n = Object.assign({}, picks[0]); n[f.key] = e.target.value; picks[1](n); page[1](0); } },
              h("option", { value: "" }, f.allLabel || "All " + f.label.toLowerCase()), f.options.map(function (o) { return h("option", { key: o, value: o }, o); })),
            h(Icon, { name: "chevron-down" }));
        }),
        narrowed && h(Button, { variant: "ghost", size: "sm", onClick: reset }, "Reset")),
      h("div", { className: "mk-table__scroll", tabIndex: 0, role: "region", "aria-label": props.caption },
        h("table", null, h("caption", { className: "mk-sr" }, props.caption),
          h("thead", null, h("tr", null, columns.map(function (c) {
            var on = sort[0] && sort[0].key === c.key;
            return h("th", { key: c.key, scope: "col", className: c.numeric ? "mk-right" : undefined, "aria-sort": on ? (sort[0].dir === "asc" ? "ascending" : "descending") : undefined },
              c.sortable === false ? c.label : h("button", { type: "button", onClick: function () { sortBy(c.key); } }, c.label, h(Icon, { name: on ? (sort[0].dir === "asc" ? "arrow-up" : "arrow-down") : "chevrons-up-down" })));
          }), actions.length > 0 && h("th", { className: "mk-act" }, h("span", { className: "mk-sr" }, "Actions")))),
          h("tbody", null, visible.map(function (r) {
            var can = actions.filter(function (a) { return !a.when || a.when(r); });
            return h("tr", { key: r[rowKey] }, columns.map(function (c) {
              return h("td", { key: c.key, className: c.numeric ? "mk-right mk-num" : undefined }, c.render ? c.render(r) : r[c.key]);
            }), actions.length > 0 && h("td", { className: "mk-act" }, can.length > 0 && h(RowMenu, { row: r, name: String(r[columns[0].key]), actions: can, onAction: props.onAction || function () {} })));
          }), visible.length === 0 && h("tr", null, h("td", { className: "mk-empty", colSpan: columns.length + (actions.length ? 1 : 0) }, narrowed ? "Nothing matches this search and these filters." : props.emptyText || "Nothing here yet."))))),
      h("div", { className: "mk-table__foot mk-num" },
        h("span", { role: "status" }, shown.length ? (at * size + 1) + "\u2013" + (at * size + visible.length) + " of " + shown.length.toLocaleString() : "0 results"),
        h("div", null, h(Button, { variant: "secondary", size: "sm", disabled: at === 0, onClick: function () { page[1](at - 1); } }, "Previous"),
          "Page " + (at + 1) + " of " + pages,
          h(Button, { variant: "secondary", size: "sm", disabled: at >= pages - 1, onClick: function () { page[1](at + 1); } }, "Next"))));
  }

  window.Marketplace = { Button: Button, Badge: Badge, StarRating: StarRating, ProductCard: ProductCard, FilterPill: FilterPill, PriceRange: PriceRange, FilterSidebar: FilterSidebar, DataTable: DataTable, KpiCard: KpiCard, TextField: TextField, SelectField: SelectField, ImageDropzone: ImageDropzone, ConfirmModal: ConfirmModal, Icon: Icon, formatMoney: formatMoney };
})();
