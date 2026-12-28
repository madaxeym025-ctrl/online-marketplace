import { Badge } from "../ui";

const LOOK = {
  // Payments
  PENDING: ["warning", "Pending"],
  PAID: ["success", "Paid"],
  FAILED: ["danger", "Failed"],
  REFUNDED: ["neutral", "Refunded"],
  // Delivery
  SHIPPED: ["neutral", "Shipped"],
  DELIVERED: ["success", "Delivered"],
  CANCELLED: ["neutral", "Cancelled"],
  TO_SHIP: ["warning", "To ship"],
  // Accounts and branches
  ACTIVE: ["success", "Active"],
  SUSPENDED: ["danger", "Suspended"],
  // Restock requests
  APPROVED: ["neutral", "Approved"],
  FULFILLED: ["success", "Fulfilled"],
  // Inbox
  UNASSIGNED: ["warning", "Unassigned"],
  ASSIGNED: ["neutral", "Assigned"],
  REPLIED: ["success", "Replied"],
} as const;
export function StatusBadge({ status }: { status: keyof typeof LOOK }) {
  const [tone, label] = LOOK[status];
  return <Badge tone={tone} dot={tone !== "neutral"}>{label}</Badge>;
}
/** What a branch has to know about an order: is it paid, and has it been sent? */
export function deliveryStatus(payment: string, fulfilment: string): keyof typeof LOOK | null {
  if (payment !== "PAID") return null;
  return fulfilment === "PENDING" ? "TO_SHIP" : (fulfilment as "SHIPPED");
}
