Collects several product photos by drag and drop or by browsing.

**You provide** `value` with `onChange`, a list of `{ id, name, url, file }`. Optional: `maxFiles` (8), `maxSizeMB` (5), `accept`, `label`.

- It does not upload. Send each `file` from `onChange`, and check type and size again on the server.
- The first image is the one the catalog shows. Make main moves another one there.
- Files of the wrong type, over the size limit or past the count are refused by name, and the rest are kept.
