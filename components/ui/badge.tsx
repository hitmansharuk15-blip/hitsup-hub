import { cn } from "@/lib/utils";

const toneMap: Record<string, string> = {
  electric: "bg-electric/10 text-electric",
  navy: "bg-navy/10 text-navy",
  emerald: "bg-emerald/10 text-emerald",
  slate: "bg-slate-100 text-slate-600",
  white: "bg-white/90 text-navy backdrop-blur",
};

export function Badge({
  children,
  tone = "electric",
  className,
}: {
  children: React.ReactNode;
  tone?: keyof typeof toneMap;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide",
        toneMap[tone],
        className
      )}
    >
      {children}
    </span>
  );
}