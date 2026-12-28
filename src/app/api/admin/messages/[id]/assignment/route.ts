import { inboxRoutes } from "@/lib/inbox";
import { ContactMessage } from "@/models";

export const PUT = inboxRoutes(ContactMessage, "Message").assign;
