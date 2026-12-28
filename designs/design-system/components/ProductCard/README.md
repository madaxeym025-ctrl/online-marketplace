Presents one product in a catalog grid with its photo, price and one action.

**You provide** `title`, `price`, `image` with `imageAlt`, `rating`, `reviews` and `category`. Optional: `compareAt`, `stock`, `badge`, `href`, `currency`, `locale`, `adding`.

- **One action per card.** `action="cart"` shows Add to Cart. `action="quickview"` shows Quick View: use it when the buyer must choose a size, color or quantity first.
- **One image ratio per grid.** `ratio="1:1"` is the default. Use `"4:3"` for a whole category of wide goods, never card by card, or the titles stop lining up.
- Photos fit inside the frame uncropped and blend into `canvas`, so supply them on white.
- Titles always take two lines of height and cut off after the second.
- `density="compact"` is for the catalog, `"comfortable"` for Home.
- The old price shows only when `compareAt` is higher than `price`.
- When `stock` is "Out of Stock", Add to Cart is disabled and says so.
- Lay cards out with `repeat(auto-fill, minmax(200px, 1fr))` and a `space-4` gap.
