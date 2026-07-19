import * as React from "react";
import { cn } from "./utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "glass" | "ghost";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-950 disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98]",
          variant === "primary" && "bg-indigo-600 text-white hover:bg-indigo-500 shadow-lg shadow-indigo-600/20",
          variant === "secondary" && "bg-slate-800 text-slate-100 hover:bg-slate-700 border border-slate-700",
          variant === "glass" && "bg-white/5 text-white hover:bg-white/10 border border-white/10 backdrop-blur-md",
          variant === "ghost" && "text-slate-400 hover:text-white hover:bg-white/5",
          className
        )}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";
