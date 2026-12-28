const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export const money = (cents: number) => usd.format(cents / 100);
export const num = (n: number) => n.toLocaleString("en-US");
export const units = (n: number) => `${num(n)} ${n === 1 ? "unit" : "units"}`;
export const percentBelow = (price: number, reference: number) => Math.round((1 - price / reference) * 100);
export const formatDate = (date: Date) => day.format(date);
