Narrows a product grid by category, availability and price.

**You provide** `groups` (each with `id`, `label` and `options` carrying a `count`), an optional `price` range, and `value` with `onChange`. The value is an object of checked options by group, plus `price: [low, high]`.

- 240 to 280px wide beside the grid. Under 900px, put it in a panel opened by a Filters button.
- Options within a group widen the result, and groups narrow it.
- Counts are yours to supply, and should reflect the other filters in force.
- Clear all appears only when something is set.
