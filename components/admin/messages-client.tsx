"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  Clock,
  ExternalLink,
  Mail,
  Reply,
  Trash2,
  User,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatTimeAgo } from "@/lib/utils";
import type { ContactMessage } from "@/lib/store/messages-store";

function gmailComposeUrl(m: ContactMessage) {
  const subject = encodeURIComponent(
    m.subject.toLowerCase().startsWith("re:") ? m.subject : `Re: ${m.subject}`
  );
  const body = encodeURIComponent(
    `Hi ${m.name},\n\nThanks for contacting HITSUP HUB.\n\n\n\nBest regards,\nHITSUP HUB Team`
  );
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    m.email
  )}&su=${subject}&body=${body}`;
}

function mailtoUrl(m: ContactMessage) {
  const subject = encodeURIComponent(
    m.subject.toLowerCase().startsWith("re:") ? m.subject : `Re: ${m.subject}`
  );
  const body = encodeURIComponent(
    `Hi ${m.name},\n\nThanks for contacting HITSUP HUB.\n\n\n\nBest regards,\nHITSUP HUB Team`
  );
  return `mailto:${encodeURIComponent(m.email)}?subject=${subject}&body=${body}`;
}

export function MessagesClient({ initial }: { initial: ContactMessage[] }) {
  const [messages, setMessages] = useState<ContactMessage[]>(initial);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function runAction(id: string, action: "mark-read" | "mark-replied" | "delete") {
    setBusyId(id);
    try {
      const res = await fetch("/api/admin/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.messages)) {
        setMessages(data.messages);
      }
    } finally {
      setBusyId(null);
    }
  }

  function openGmailReply(m: ContactMessage) {
    // auto mark as replied (non-blocking)
    runAction(m.id, "mark-replied");
    window.open(gmailComposeUrl(m), "_blank", "noopener,noreferrer");
  }

  if (messages.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-white p-10 text-center shadow-card">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-ivory text-slate-400">
          <Mail className="h-6 w-6" />
        </span>
        <h2 className="mt-4 font-heading text-lg font-bold text-navy">
          No messages yet
        </h2>
        <p className="mt-1.5 text-sm text-slate-500">
          Messages sent from the public{" "}
          <Link href="/contact" className="font-semibold text-electric hover:underline">
            Contact page
          </Link>{" "}
          will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {messages.map((m) => {
        const isNew = m.status === "NEW";
        const isReplied = m.status === "REPLIED";
        return (
          <div
            key={m.id}
            className={`rounded-2xl border bg-white p-5 shadow-card ${
              isNew ? "border-electric/40" : "border-border"
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  {isNew ? (
                    <Badge tone="electric">NEW</Badge>
                  ) : isReplied ? (
                    <Badge tone="emerald">REPLIED</Badge>
                  ) : (
                    <Badge tone="slate">READ</Badge>
                  )}
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <Clock className="h-3.5 w-3.5" />
                    {formatTimeAgo(m.createdAt)}
                  </span>
                </div>

                <h3 className="mt-2 break-words font-heading text-base font-bold text-navy">
                  {m.subject}
                </h3>

                <p className="mt-1 inline-flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5 font-medium text-navy">
                    <User className="h-3.5 w-3.5 text-slate-400" /> {m.name}
                  </span>
                  <a
                    href={`mailto:${m.email}`}
                    className="inline-flex items-center gap-1.5 font-mono text-electric hover:underline"
                  >
                    <Mail className="h-3.5 w-3.5" /> {m.email}
                  </a>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => openGmailReply(m)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-electric px-3.5 text-xs font-bold text-white transition-colors hover:bg-electric/90"
                >
                  <Reply className="h-3.5 w-3.5" /> Reply in Gmail
                </button>

                <a
                  href={mailtoUrl(m)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-white px-3 text-xs font-semibold text-navy hover:border-electric/40 hover:text-electric"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Mail app
                </a>

                {!isReplied && (
                  <button
                    type="button"
                    disabled={busyId === m.id}
                    onClick={() => runAction(m.id, "mark-replied")}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-emerald/40 bg-emerald/10 px-3 text-xs font-semibold text-emerald hover:bg-emerald/15"
                  >
                    <Check className="h-3.5 w-3.5" /> Mark replied
                  </button>
                )}

                <button
                  type="button"
                  disabled={busyId === m.id}
                  onClick={() => runAction(m.id, "delete")}
                  aria-label="Delete message"
                  className="grid h-9 w-9 place-items-center rounded-xl border border-border text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 rounded-xl bg-ivory/70 p-4 text-sm leading-relaxed text-slate-700 whitespace-pre-wrap break-words">
              {m.message}
            </div>

            {isNew && (
              <div className="mt-3">
                <button
                  type="button"
                  disabled={busyId === m.id}
                  onClick={() => runAction(m.id, "mark-read")}
                  className="text-xs font-semibold text-slate-500 hover:text-navy"
                >
                  Mark as read
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}