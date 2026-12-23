import { useEffect, useState } from "react";
import { Check, Flag } from "lucide-react";
import type { ChatFlag } from "@/lib/analyze.functions";
import { cn } from "@/lib/utils";

export function FlagsBar({ flags }: { flags: ChatFlag[] | undefined }) {
  const [active, setActive] = useState(0);
  useEffect(() => setActive(0), [flags]);

  if (!flags) return <p className="text-sm text-muted-foreground">Good and bad signs in how they text will appear here.</p>;
  if (!flags.length) return <p className="text-sm text-muted-foreground">Nothing stood out either way in this chat.</p>;

  const current = flags[active];
  return (
    <>
      <div className="print:hidden">
        <div className="flex flex-wrap gap-2">
          {flags.map((f, i) => {
            const red = f.type === "red";
            const Icon = red ? Flag : Check;
            return (
              <button key={i} type="button" aria-pressed={i === active} onClick={() => setActive(i)}
                className={cn("inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition",
                  red ? "border-destructive/40 text-destructive hover:bg-destructive/10" : "border-success/40 text-success hover:bg-success/10",
                  i === active && (red ? "border-destructive bg-destructive/15" : "border-success bg-success/15"))}>
                <Icon className="size-3.5 shrink-0" aria-hidden />
                <span className="sr-only">{red ? "Red flag: " : "Green flag: "}</span>{f.label}
              </button>
            );
          })}
        </div>
        <p aria-live="polite" className="mt-4 text-sm leading-relaxed text-muted-foreground">{current?.evidence}</p>
      </div>
      <ul className="hidden space-y-2 text-sm print:block">
        {flags.map((f, i) => (
          <li key={i}>
            <span className={cn("font-medium", f.type === "red" ? "text-destructive" : "text-success")}>
              {f.type === "red" ? "Red" : "Green"}: {f.label}.
            </span>{" "}
            <span className="text-muted-foreground">{f.evidence}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
