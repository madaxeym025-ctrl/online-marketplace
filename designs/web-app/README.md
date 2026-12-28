# Hybrid marketplace web app (preview)

- `index.html` is the preview bar: page tabs, Desktop/Phone switch, Reset data. It loads `app.html` in a frame.
- `app.html` is the web app. It is responsive by itself: 900px and 640px are the main breakpoints.
- `js/data.js` holds sample data and the pricing rules (`priceFor`, `nudge`, `tierProblem`).
- `js/branch.js` restock orders and the contact inboxes, with `inboxFor` deciding what a branch sees.
- `js/ui.js` header, footer, product card. `js/store.js` public pages. `js/admin.js` dashboards. `js/app.js` routes and state.
- `css/tokens.css` and `css/marketplace.css` are copies from `../design-system/`. New layouts are in `css/app.css`.

State is kept in the browser only. There is no server, sign-in or payment. A live build must enforce roles, prices and stock on the server.
