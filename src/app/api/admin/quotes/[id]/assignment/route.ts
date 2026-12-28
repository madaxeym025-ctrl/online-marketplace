import { inboxRoutes } from "@/lib/inbox";
import { QuoteRequest } from "@/models";

export const PUT = inboxRoutes(QuoteRequest, "Quote").assign;
