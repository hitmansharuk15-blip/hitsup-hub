import type { Metadata } from "next";
import { Mail, Clock, MessageSquare, MapPin } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { ContactForm } from "@/components/shared/contact-form";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with the HITSUP HUB team — press, partnerships, feedback, or bug reports.",
};

const channels = [
  {
    icon: Mail,
    title: "Email",
    value: "hitmansharuk15@gmail.com",
    hint: "General inquiries",
  },
  {
    icon: MessageSquare,
    title: "Support",
    value: "support@hitsup-hub.example",
    hint: "Issues with a download or account",
  },
  {
    icon: Clock,
    title: "Response time",
    value: "Within 1 business day",
    hint: "Monday to Friday",
  },
  {
    icon: MapPin,
    title: "Headquarters",
    value: "Villupuram, Tamil Nadu, India",
    hint: "Team across 5 time zones",
  },
];

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Get in touch"
        description="Press, partnerships, feedback, or a broken link — send us a note and we'll reply within one business day."
      />

      <section className="container-tight py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <ContactForm />
          </div>

          <aside className="lg:col-span-2">
            <h2 className="font-heading text-lg font-bold text-navy">
              Other ways to reach us
            </h2>
            <div className="mt-5 grid gap-4">
              {channels.map((c) => (
                <div
                  key={c.title}
                  className="rounded-2xl border border-border bg-white p-5 shadow-card"
                >
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-ivory text-navy">
                    <c.icon className="h-5 w-5" />
                  </span>
                  <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {c.title}
                  </p>
                  <p className="mt-1 font-heading text-sm font-bold text-navy">
                    {c.value}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{c.hint}</p>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}