"use client";
import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes, forwardRef } from "react";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "ghost" | "outline";
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center rounded-lg text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50",
        variant === "default" && "bg-white text-black hover:bg-white/90 px-4 py-2",
        variant === "ghost" && "text-white/60 hover:text-white hover:bg-white/10 px-4 py-2",
        variant === "outline" && "border border-white/10 text-white/70 hover:bg-white/10 px-4 py-2",
        className
      )}
      {...props}
    />
  )
);
Button.displayName = "Button";
export { Button };
