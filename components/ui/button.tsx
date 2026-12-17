import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

const VARIANTS = {
  primary: "bg-brand text-white hover:bg-brand-hover",
  accent: "bg-accent font-semibold text-[#1b1206] hover:brightness-105",
  secondary: "border border-control/50 bg-surface text-fg hover:bg-surface-2",
  ghost: "text-muted hover:bg-surface-2 hover:text-fg",
};

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof VARIANTS;
  size?: "md" | "lg";
};

export function Button({ variant = "primary", size = "md", className, type = "button", ...rest }: Props) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-[10px] font-medium transition-transform active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
        size === "lg" ? "min-h-13 px-6 text-base" : "min-h-11 px-4 text-sm",
        VARIANTS[variant],
        className,
      )}
      {...rest}
    />
  );
}

export function IconButton({
  label,
  className,
  type = "button",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex size-11 shrink-0 items-center justify-center rounded-[10px] text-muted hover:bg-surface-2 hover:text-fg",
        className,
      )}
      {...rest}
    />
  );
}
