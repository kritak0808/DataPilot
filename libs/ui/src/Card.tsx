import * as React from "react";
import { cn } from "./utils";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  glow?: boolean;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, glow = false, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "relative rounded-xl border border-slate-800 bg-slate-950/50 backdrop-blur-md text-slate-50 p-6 shadow-xl transition-all duration-300 hover:border-indigo-500/30 hover:shadow-indigo-500/5",
          glow && "after:absolute after:inset-0 after:-z-10 after:rounded-xl after:bg-gradient-to-r after:from-indigo-500/10 after:to-purple-500/10 after:blur-xl after:opacity-0 hover:after:opacity-100 after:transition-opacity after:duration-500",
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = "Card";
