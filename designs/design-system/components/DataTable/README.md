Lists admin records with sorting, search, filters, pages and a menu of row actions.

**You provide** `caption`, `columns`, `rows`, and as needed `filters`, `actions` with `onAction(actionId, row)`, `pageSize` and `defaultSort`.

- A column takes `key`, `label`, and optionally `numeric` (right-aligned, tabular), `render(row)` and `sortable: false`. Sorting and search use the raw `row[key]`, not what `render` returns.
- An action takes `id`, `label`, and optionally `danger` and `when(row)`. Show Approve only on rows that are Pending.
- Delete never acts straight from the menu. Open ConfirmModal, naming the record.
- **It works on rows already in the browser.** That suits up to a few thousand. For a larger catalog, sorting, search and paging must move to the server, which this component does not do.
- Narrow screens scroll the table sideways. No column is hidden.
