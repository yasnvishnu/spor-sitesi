import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold tracking-wide transition-colors",
  {
    variants: {
      variant: {
        default:
          "border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)]",
        lime: "border-[var(--accent)]/30 bg-[var(--accent-soft)] text-[var(--accent)]",
        emerald:
          "border-emerald-500/30 bg-emerald-500/12 text-emerald-400",
        sky: "border-sky-500/30 bg-sky-500/12 text-sky-400",
        amber: "border-amber-500/30 bg-amber-500/12 text-amber-400",
        destructive:
          "border-rose-500/30 bg-rose-500/12 text-rose-400",
        outline: "border-[var(--border)] text-[var(--muted)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
