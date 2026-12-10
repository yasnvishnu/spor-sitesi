"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, value, onChange, onBlur, ...props }, ref) => {
  // Keep the editable text separate from the numeric domain value.
  // Uncontrolled form fields and string-valued fields retain native behavior.
  const numeric = type === "number" && typeof value === "number";
  const [draft, setDraft] = React.useState<string | null>(null);
  const lastEmitted = React.useRef<number | null>(null);
  React.useEffect(() => {
    if (!numeric || (lastEmitted.current !== null && value !== lastEmitted.current)) {
      setDraft(null);
    }
  }, [numeric, value]);

  const handleChange: React.ChangeEventHandler<HTMLInputElement> = (event) => {
    if (!numeric) {
      onChange?.(event);
      return;
    }
    const raw = event.currentTarget.value;
    setDraft(raw);
    const next = event.currentTarget.valueAsNumber;
    if (raw === "" || !Number.isFinite(next)) return;
    if (props.min !== undefined && next < Number(props.min)) return;
    if (props.max !== undefined && next > Number(props.max)) return;
    lastEmitted.current = next;
    onChange?.(event);
  };

  const handleBlur: React.FocusEventHandler<HTMLInputElement> = (event) => {
    setDraft(null);
    lastEmitted.current = null;
    onBlur?.(event);
  };
  return (
    <input
      type={type}
      className={cn(
        "flex h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--muted)]/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      ref={ref}
      {...props}
      value={numeric && draft !== null ? draft : value}
      onChange={handleChange}
      onBlur={handleBlur}
    />
  );
});
Input.displayName = "Input";

export { Input };
