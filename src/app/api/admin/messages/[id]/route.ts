import { inboxRoutes } from "@/lib/inbox";
import { ContactMessage } from "@/models";

export const GET = inboxRoutes(ContactMessage, "Message").read;
