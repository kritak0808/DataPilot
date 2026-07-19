import * as React from "react";
import { cn } from "./utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "success" | "warning" | "error" | "info" | "neutral";
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = "neutral", ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(
          "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold border transition-colors duration-200",
          variant === "success" && "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
          variant === "warning" && "bg-amber-500/10 text-amber-400 border-amber-500/20",
          variant === "error" && "bg-rose-500/10 text-rose-400 border-rose-500/20",
          variant === "info" && "bg-sky-500/10 text-sky-400 border-sky-500/20",
          variant === "neutral" && "bg-slate-500/10 text-slate-400 border-slate-500/20",
          className
        )}
        {...props}
      />
    );
  }
);

Badge.displayName = "Badge";
