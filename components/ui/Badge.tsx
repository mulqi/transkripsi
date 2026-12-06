import { cn } from "@/lib/utils";

type BadgeTone = "neutral" | "listening" | "speaking" | "error";

interface BadgeProps {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}

const tones: Record<BadgeTone, string> = {
  neutral: "border-slate-500/40 bg-slate-500/10 text-slate-200",
  listening: "border-sky-400/50 bg-sky-400/10 text-sky-200",
  speaking: "border-emerald-400/50 bg-emerald-400/10 text-emerald-200",
  error: "border-red-400/50 bg-red-400/10 text-red-200",
};

export default function Badge({
  children,
  tone = "neutral",
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex min-h-8 items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
