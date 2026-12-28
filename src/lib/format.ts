const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export const money = (cents: number) => usd.format(cents / 100);
export const num = (n: number) => n.toLocaleString("en-US");
export const units = (n: number) => `${num(n)} ${n === 1 ? "unit" : "units"}`;
export const percentBelow = (price: number, reference: number) => Math.round((1 - price / reference) * 100);
const minute = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Mogadishu" });
/** With the time, on East Africa Time. */
export const formatDateTime = (date: Date) => `${minute.format(date)} EAT`;
export const formatDate = (date: Date) => day.format(date);
/** "12.50" becomes 1250 cents. Returns null for anything that is not a price. */
export const parseMoney = (text: string) => {
  const match = /^(\d{1,7})(?:\.(\d{1,2}))?$/.exec(text.trim());
  return match ? Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0")) : null;
};
/** For a text box: 1250 becomes "12.50". */
export const moneyInput = (cents: number | null | undefined) => (cents == null ? "" : (cents / 100).toFixed(2));
