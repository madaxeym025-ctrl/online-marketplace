Takes one line of text, or several with `multiline`.

**You provide** `label`, and `value` with `onChange` (the native event) or `defaultValue`. Optional: `hint`, `error`, `optional`, `prefix`, `multiline`, `disabled`, and any native input attribute.

- Every field has a visible label. A placeholder is an example, not a label.
- `error` replaces the hint. Say what to do: "Enter a price above $0."
- Mark optional fields, not required ones.
- Check a field when it loses focus or on submit, not on each keystroke.
