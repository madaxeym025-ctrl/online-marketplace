Switches one category or quick filter on and off above a product grid.

**You provide** `label`, and `active` with `onChange` (or `defaultActive` to let it keep its own state). Optional: `count`.

- Active shows a check mark, a blue outline and a tint, so it does not rely on color.
- Each pill toggles by itself. For a single choice, set `active` from the parent.
- Let pills wrap. Past about eight, move the rest into FilterSidebar.
