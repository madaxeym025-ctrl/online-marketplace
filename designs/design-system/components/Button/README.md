Starts an action: add to cart, save, approve, delete.

**You provide** the label as children, and `onClick`. Optional: `variant`, `size`, `icon`, `loading`, `disabled`, `fullWidth`, and any native button attribute.

| Variant | Use |
|---|---|
| `primary` | The main action of a view. One per view, except on product cards, where each card has its own. |
| `secondary` | Outlined. The alternative beside a primary button, and Quick View. |
| `ghost` | Low-weight actions inside a panel, such as Clear all. |
| `danger` | The confirming button of a destructive action, inside a modal. |

| Size | Height | Use |
|---|---|---|
| `sm` | 32px | Compact product cards and admin tables |
| `md` | 40px | Forms and modals |
| `lg` | 48px | Marketing pages and checkout |

- On touch screens every size grows to at least 44px.
- Set `loading` while a request runs. The label stays, the click is ignored and keyboard focus is kept.
- Buttons default to `type="button"`. Pass `type="submit"` in a form.
- Do not put a danger button straight on a page. Open ConfirmModal first.
