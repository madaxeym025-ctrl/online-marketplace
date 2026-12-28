Sets a minimum and maximum price with a two-handle slider or by typing.

**You provide** `max`, and `value` as `[low, high]` with `onChange`. Optional: `min`, `step`, `currency`, `locale`.

- The boxes let people enter an exact price, which a slider alone does not.
- A typed price applies on Enter or when the box loses focus, and is kept within range.
- `onChange` fires while dragging. Wait about 300ms before you query the server.
- For a catalog running from $1 to $10,000, cap `max` near the 95th percentile. A linear slider is otherwise unusable at the low end.
