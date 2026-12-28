Online Marketplace is clean, high-trust and high-density e-commerce. Product photos and prices lead, and everything else stays quiet so that people can scan fast.

## Principles

- Use light mode. Set pages on `canvas` and everything that holds content on `surface`.
- Spend `primary` on actions and nothing else, so that blue always means "you can press this".
- Match density to the page. Home, About and Contact are comfortable. The product catalog and admin dashboards are compact.

| | Comfortable | Compact |
|---|---|---|
| Pages | Home, About, Contact | Catalog, admin |
| Between sections | `space-16` | `space-12` |
| Card padding | `space-4` | `space-3` |
| Page title | `display-h1` | `section-h2` |
| Button | `lg` | `sm` or `md` |

## Color

- Use `success`, `warning` and `danger` as fills, dots and icons. For words, use `success-text`, `warning-text` and `danger-text`: the base green and orange are under 4.5:1 on white.
- `accent` is always a fill, with `on-accent` text. Never set white text on it, and never use it as a text color.
- Keep `accent` for promotion and ratings, and `warning` for states that need attention. Amber and orange look alike at badge size, so the word must always be there.
- `text-muted` is for disabled controls and decorative icons. Set metadata, placeholders and help text in `text-secondary`.
- `border` divides and outlines cards. Outline anything a person operates with `border-strong`.
- Tokens whose note begins "Added" extend the source palette. The others are its exact values.

## Type

- Inter throughout. `body` at 14px is the default, and nothing goes below `small` at 12px.
- Set prices, revenue, stock counts and any column of figures with `font-variant-numeric: tabular-nums` (the `mk-num` class).
- Prices use `price`. KPI values use `stat-value`. Both reuse existing sizes in bold.
- Keep paragraphs under about 75 characters a line.

## Spacing, shape and shadow

- Take every gap and padding from the 4px scale.
- `radius-control` for buttons and inputs, `radius-card` for cards, panels, tables and modals, `radius-pill` for badges and filter pills.
- Cards rest on `shadow-rest` with a `border` outline, and lift to `shadow-raised` on hover. Dropdowns and modals use `shadow-raised`.

## Interaction

- Focus is a solid 2px `focus-ring` outline set 2px clear of the control. Never remove it.
- Controls grow to at least 44px on touch screens.
- Nothing appears only on hover. Phones have no hover.
- Every destructive action goes through ConfirmModal.
- Motion is limited to short color and shadow changes and the button spinner. All of it stops under Reduce Motion.

## Words

- Write actions as verbs: Add to Cart, Quick View, Edit, Delete, Approve.
- Use the status names exactly: In Stock, Low Stock, Out of Stock, Paid, Pending, Active, Suspended.
- Errors say what to do next: "Enter a price above $0."
- No emoji.

## Icons and images

- Icons are Lucide outlines, 2px stroke, 16px in controls. Color comes from the text beside them. The source names no icon set, so this is a substitute that can be swapped.
- Shoot products on white, square by default. Use 4:3 only for a whole category.
- There is no logo. Set the name in Inter Bold until one exists.

## Not defined here

Do not improvise these. Ask for them first: site header and search, cart and checkout, product detail page, notifications, empty and error pages, breakpoints, dark mode, and wholesale features such as minimum order quantity and price tiers.
