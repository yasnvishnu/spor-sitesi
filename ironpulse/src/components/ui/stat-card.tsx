import * as React from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  unit?: string;
  subtext?: string;
  delta?: string | null;
  deltaTone?: "positive" | "negative" | "neutral";
  icon: LucideIcon;
  accent?: boolean;
  className?: string;
}

export function StatCard({
  label,
  value,
  unit,
  subtext,
  delta,
  deltaTone = "neutral",
  icon: Icon,
  accent = false,
  className,
}: StatCardProps) {
  const deltaClasses =
    deltaTone === "positive"
      ? "bg-emerald-500/12 text-emerald-400 border-emerald-500/25"
      : deltaTone === "negative"
        ? "bg-rose-500/12 text-rose-400 border-rose-500/25"
        : "bg-[var(--surface-2)] text-[var(--muted)] border-[var(--border)]";

  return (
    <div
      className={cn(
        "ip-stat group relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5 transition-all duration-150 hover:border-[var(--accent)]/40",
        accent && "border-[var(--accent)]/35 bg-gradient-to-br from-[var(--surface)] to-[var(--accent-soft)]",
        className
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium text-[var(--muted)]">{label}</span>
        <div
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-lg border transition-colors",
            accent
              ? "border-[var(--accent)]/30 bg-[var(--accent-soft)] text-[var(--accent)]"
              : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--muted)] group-hover:text-[var(--accent)]"
          )}
        >
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-baseline gap-1.5">
        <span className="font-display text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-[var(--text)]">
          {value}
        </span>
        {unit ? (
          <span className="text-xs font-semibold text-[var(--muted)]">
            {unit}
          </span>
        ) : null}
      </div>
      {(delta || subtext) && (
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          {delta ? (
            <span
              className={cn(
                "inline-flex items-center rounded-md border px-1.5 py-0.5 text-[11px] font-semibold tabular-nums",
                deltaClasses
              )}
            >
              {delta}
            </span>
          ) : null}
          {subtext ? (
            <span className="text-[11px] text-[var(--muted)] line-clamp-1">
              {subtext}
            </span>
          ) : null}
        </div>
      )}
    </div>
  );
}
