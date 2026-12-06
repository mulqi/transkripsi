"use client";

import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface SliderProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string;
  valueLabel?: string;
}

export default function Slider({
  label,
  valueLabel,
  className,
  id,
  ...props
}: SliderProps) {
  const inputId = id ?? label.toLowerCase().replaceAll(" ", "-");

  return (
    <div className="flex min-w-40 flex-col gap-2">
      <label
        htmlFor={inputId}
        className="flex items-center justify-between gap-3 text-sm text-[var(--text-primary)]"
      >
        <span>{label}</span>
        {valueLabel && (
          <span className="font-mono text-xs text-[var(--text-secondary)]">
            {valueLabel}
          </span>
        )}
      </label>
      <input
        id={inputId}
        type="range"
        className={cn(
          "h-12 w-full cursor-pointer accent-sky-400 focus-visible:ring-2 focus-visible:ring-sky-400",
          className,
        )}
        {...props}
      />
    </div>
  );
}
