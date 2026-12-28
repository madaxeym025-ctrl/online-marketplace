import { inboxRoutes } from "@/lib/inbox";
import { ContactMessage } from "@/models";

export const POST = inboxRoutes(ContactMessage, "Message").reply;
