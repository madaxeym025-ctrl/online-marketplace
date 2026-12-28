Asks for a second decision before something is deleted or suspended.

**You provide** `open`, `title`, the consequence as children, `confirmLabel`, `onConfirm` and `onCancel`. Optional: `loading`, `cancelLabel`, `tone`. `inline` draws it in the page, for documentation only.

- Name the record in the title and repeat the verb on the button: "Delete product", never "OK" or "Yes".
- Say what is lost and whether it can be undone.
- Focus starts on Cancel. Escape and a click outside both cancel.
- Keep it open with `loading` until the server answers.
- Do not use it for actions that can be undone.
