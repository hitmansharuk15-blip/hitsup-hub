"use client";

import { useState } from "react";
import { Send, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const initial = { name: "", email: "", subject: "", message: "" };

export function ContactForm() {
  const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  function update<K extends keyof typeof initial>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (form.name.trim().length < 2) {
      setError("Please enter your name.");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (form.message.trim().length < 5) {
      setError("Please write a slightly longer message.");
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Could not send message.");
        setBusy(false);
        return;
      }

      setBusy(false);
      setDone(true);
    } catch {
      setError("Network error. Please try again.");
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-2xl border border-border bg-white p-8 text-center shadow-card sm:p-10">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald/10 text-emerald">
          <Check className="h-6 w-6" />
        </span>
        <h3 className="mt-4 font-heading text-lg font-bold text-navy">Message sent</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
          Thanks for reaching out — we&apos;ve received your message and will
          reply to{" "}
          <span className="font-semibold text-navy">{form.email}</span> within one
          business day.
        </p>
        <button
          type="button"
          onClick={() => {
            setDone(false);
            setForm(initial);
          }}
          className="mt-5 text-sm font-semibold text-electric hover:underline"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-2xl border border-border bg-white p-6 shadow-card sm:p-8"
    >
      {error && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
        >
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name">
          <Input
            required
            placeholder="Sharuk"
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
          />
        </Field>
        <Field label="Email">
          <Input
            type="email"
            required
            placeholder="sharuk123@example.com"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
          />
        </Field>
      </div>

      <div className="mt-4">
        <Field label="Subject">
          <Input
            required
            placeholder="How can we help?"
            value={form.subject}
            onChange={(e) => update("subject", e.target.value)}
          />
        </Field>
      </div>

      <div className="mt-4">
        <Field label="Message">
          <textarea
            required
            rows={5}
            placeholder="Tell us what's on your mind…"
            value={form.message}
            onChange={(e) => update("message", e.target.value)}
            className="flex w-full rounded-xl border border-border bg-white px-4 py-3 text-base sm:text-sm text-navy placeholder:text-slate-400 transition-colors focus:border-electric focus:outline-none focus:ring-2 focus:ring-electric/20"
          />
        </Field>
      </div>

      <div className="mt-6 flex items-center justify-end">
        <Button type="submit" disabled={busy} size="lg">
          {busy ? (
            "Sending…"
          ) : (
            <>
              <Send className="h-4 w-4" /> Send message
            </>
          )}
        </Button>
      </div>
    </form>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
        {label}
      </span>
      {children}
    </label>
  );
}