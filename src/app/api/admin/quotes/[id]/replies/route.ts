import { inboxRoutes } from "@/lib/inbox";
import { QuoteRequest } from "@/models";

export const POST = inboxRoutes(QuoteRequest, "Quote").reply;
