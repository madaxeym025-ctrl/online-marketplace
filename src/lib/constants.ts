/** Shared enums and business rules. Safe to import from client components. */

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
export const PAYMENT_STATUSES = ["PENDING", "PAID", "FAILED", "REFUNDED"] as const;
export const FULFILMENT_STATUSES = ["PENDING", "SHIPPED", "DELIVERED", "CANCELLED"] as const;

export const CONTACT_TOPICS = [
  "A retail order",
  "A wholesale order",
  "A delivery",
  "Something else",
] as const;

export const INBOX_STATUSES = ["UNASSIGNED", "ASSIGNED", "REPLIED"] as const;

/** Platform commission in basis points: 1000 = 10%. Charged on items, not on shipping. */
export const COMMISSION_BPS = 1000;
