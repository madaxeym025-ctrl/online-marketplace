/** Shared enums and business rules. Safe to import from client components. */

/** The brand, as customers and staff see it. Database, package and photo folder names do not follow it. */
export const SITE_NAME = "Online Business";

export const ROLES = ["SUPER_ADMIN", "SUB_ADMIN", "CUSTOMER"] as const;
export type Role = (typeof ROLES)[number];

export const ACCOUNT_STATUSES = ["PENDING", "ACTIVE", "SUSPENDED"] as const;

export const CATEGORIES = [
  "Electronics",
  "Home & Office",
  "Kitchen",
  "Bags",
  "Apparel",
  "Packaging",
] as const;

export const PRODUCT_BADGES = ["TOP_SELLER", "FLASH_SALE"] as const;

export const BRANCH_ORDER_STATUSES = ["PENDING", "APPROVED", "FULFILLED"] as const;

export const PAYMENT_METHODS = ["MOBILE_MONEY", "CARD", "BANK_TRANSFER"] as const;
/** What checkout accepts now. CARD waits for a card processor. */
export const CHECKOUT_PAYMENT_METHODS = ["MOBILE_MONEY", "BANK_TRANSFER"] as const;
export const PAYMENT_STATUSES = ["PENDING", "PAID", "FAILED", "REFUNDED"] as const;
export const FULFILMENT_STATUSES = ["PENDING", "SHIPPED", "DELIVERED", "CANCELLED"] as const;

/** Offered at checkout. The Order model also accepts others, so a new one needs no migration. */
export const MOBILE_MONEY_PROVIDERS = [
  { id: "EVCPLUS", label: "EVC Plus" },
  { id: "ZAAD", label: "Zaad" },
  { id: "SAHAL", label: "Sahal" },
  { id: "MPESA", label: "M-Pesa" },
] as const;

/** "EVC Plus", "evc-plus" and "EVCPLUS" are one provider. Receipts are unique per provider. */
export const normalizeProvider = (value: string) => value.toUpperCase().replace(/[^A-Z0-9]/g, "");

/** How long an order waits for its payment. After that it fails and its units go back into stock. */
export const PAYMENT_HOURS = { MOBILE_MONEY: 24, BANK_TRANSFER: 72 } as const;

/** Defaults until a Super Admin saves the settings. Shipping, in US cents. Retail items go by parcel, wholesale items by freight. */
export const SHIPPING = {
  standardCents: 900,
  expressCents: 2400,
  freightCents: 12_000,
  freeStandardFromCents: 15_000,
} as const;

export type ShippingPrices = Record<keyof typeof SHIPPING, number>;

export const CONTACT_TOPICS = [
  "A retail order",
  "A wholesale order",
  "A delivery",
  "Something else",
] as const;

export const INBOX_STATUSES = ["UNASSIGNED", "ASSIGNED", "REPLIED"] as const;

/** The default platform commission, in basis points: 1000 = 10%. Charged on items, not on shipping. */
export const COMMISSION_BPS = 1000;
