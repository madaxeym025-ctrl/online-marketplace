import { inboxRoutes } from "@/lib/inbox";
import { QuoteRequest } from "@/models";

export const GET = inboxRoutes(QuoteRequest, "Quote").list;
