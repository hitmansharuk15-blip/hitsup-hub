import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export const instant = false;

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Configuration</p>
        <h1 className="mt-1 font-heading text-2xl font-extrabold text-navy">Website Settings</h1>
        <p className="mt-1 text-sm text-slate-500">General site identity and SEO metadata.</p>
      </div>

      <div className="max-w-2xl rounded-2xl border border-border bg-white p-6 shadow-card">
        <div className="space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">Site Name</span>
            <Input defaultValue="HITSUP HUB" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">Tagline</span>
            <Input defaultValue="Discover Beyond Updates." />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">Contact Email</span>
            <Input defaultValue="hello@hitsup-hub.example" />
          </label>
          <div className="pt-2">
            <Button type="button">Save Settings</Button>
          </div>
        </div>
      </div>
    </div>
  );
}