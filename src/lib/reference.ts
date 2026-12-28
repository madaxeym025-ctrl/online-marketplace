import { randomInt } from "node:crypto";

// No 0/O or 1/I, because people read these out over the phone.
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

/** A short public reference such as MK-7QF2K9XB. Random, so it does not reveal order volume. */
export function newReference(prefix: string) {
  return `${prefix}-${Array.from({ length: 8 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("")}`;
}
