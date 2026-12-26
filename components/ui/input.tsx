import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "flex h-11 w-full min-w-0 rounded-xl border border-border bg-white px-4 text-base sm:text-sm text-navy placeholder:text-slate-400 transition-colors focus:border-electric focus:outline-none focus:ring-2 focus:ring-electric/20",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";