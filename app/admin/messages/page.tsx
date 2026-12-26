import Link from "next/link";
import { ExternalLink, Inbox, Mail } from "lucide-react";
import { readMessages } from "@/lib/store/messages-store";
import { MessagesClient } from "@/components/admin/messages-client";

export const instant = false;

export default function AdminMessagesPage() {
  const messages = readMessages();
  const unread = messages.filter((m) => m.status === "NEW").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Inbox</p>
          <h1 className="mt-1 inline-flex items-center gap-2.5 font-heading text-2xl font-extrabold text-navy">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-electric/10 text-electric">
              <Inbox className="h-5 w-5" />
            </span>
            Contact Messages
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {messages.length} total message{messages.length === 1 ? "" : "s"} ·{" "}
            <span className={unread > 0 ? "font-semibold text-electric" : ""}>
              {unread} new
            </span>{" "}
            · Messages from the public{" "}
            <Link href="/contact" className="font-semibold text-electric hover:underline">
              Contact page
            </Link>
          </p>
        </div>

        <Link
          href="/contact"
          target="_blank"
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-white px-4 text-sm font-semibold text-navy hover:border-electric/40 hover:text-electric"
        >
          <ExternalLink className="h-4 w-4" /> Open public Contact page
        </Link>
      </div>

      <div className="rounded-2xl border border-electric/20 bg-electric/5 px-4 py-3 text-xs leading-relaxed text-slate-600">
        <span className="inline-flex items-center gap-1.5 font-semibold text-electric">
          <Mail className="h-3.5 w-3.5" /> How replies work:
        </span>{" "}
        Click <strong>Reply in Gmail</strong> — Gmail opens a new compose window
        pre-filled with the customer&apos;s email, subject and reply template.
        You only need to be signed in to your Gmail in this browser.
      </div>

      <MessagesClient initial={messages} />
    </div>
  );
}