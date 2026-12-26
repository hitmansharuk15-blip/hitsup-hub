"use client";

import { useState } from "react";
import { Mail, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    // Phase 8 wires this to POST /api/newsletter — for now it's a client-side stub.
    if (!email) return;
    setDone(true);
  }

  return (
    <section className="container-tight py-16">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-navy p-8 sm:p-12">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-electric/20 blur-3xl"
        />
        <div className="relative grid gap-8 lg:grid-cols-2 lg:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white">
              <Mail className="h-3.5 w-3.5" /> Newsletter
            </span>
            <h2 className="mt-4 font-heading text-2xl font-extrabold leading-tight text-white sm:text-3xl">
              Get the best updates in your inbox
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300">
              One curated email per week. No spam — unsubscribe any time.
            </p>
          </div>

          <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
            <Input
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="border-white/15 bg-white/10 text-white placeholder:text-slate-400 focus:border-electric focus:ring-electric/30"
            />
            <Button type="submit" variant="emerald" size="lg" className="shrink-0">
              {done ? (
                <>
                  <Check className="h-4 w-4" /> Subscribed
                </>
              ) : (
                "Subscribe"
              )}
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
}