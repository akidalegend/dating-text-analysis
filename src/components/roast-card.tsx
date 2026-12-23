import { useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";
import type { Analysis } from "@/lib/analyze.functions";
import { deliverFile } from "@/lib/download";
import { ROAST_FORMATS, drawRoast, type RoastFormat } from "@/lib/roast-image";
import { cn } from "@/lib/utils";

const FORMATS: RoastFormat[] = ["square", "story"];

export function RoastCard({ data }: { data: Analysis | null }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [format, setFormat] = useState<RoastFormat>("square");
  // Made ahead of the click: phones only allow sharing straight from a tap.
  const [image, setImage] = useState<Blob | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !data?.roast) return;
    let stale = false;
    setImage(null);
    setFailed(false);
    drawRoast(canvas, data, format)
      .then((b) => { if (!stale) setImage(b); })
      .catch((e) => { console.error(e); if (!stale) setFailed(true); });
    return () => { stale = true; };
  }, [data, format]);

  if (!data) return <p className="text-sm text-muted-foreground">A one-line roast of your chat, ready to post, will appear here.</p>;
  if (!data.roast) return <p className="text-sm text-muted-foreground">No roast for this one. This chat doesn't feel like something to joke about.</p>;

  const { width, height } = ROAST_FORMATS[format];
  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] md:items-center">
      <canvas ref={canvasRef} width={width} height={height} role="img" aria-label={`Roast card: ${data.roast}`}
        className={cn("h-auto w-full rounded-xl border border-border", format === "story" && "mx-auto max-w-72")} />
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Card shape">
          {FORMATS.map((f) => (
            <button key={f} type="button" aria-pressed={format === f} onClick={() => setFormat(f)}
              className={cn("rounded-full border px-3.5 py-1.5 text-sm transition",
                format === f ? "border-primary bg-primary/10 text-primary" : "border-border hover:border-primary/50")}>
              {ROAST_FORMATS[f].label}
            </button>
          ))}
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">Your match's name is left out. Give the card a quick read before you post it.</p>
        <button type="button" disabled={!image} onClick={() => { if (image) void deliverFile(image, `chat-roast-${format}.png`); }}
          className="inline-flex items-center gap-2 rounded-xl bg-signal px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-40">
          <Download className="size-4" />Download card
        </button>
        {failed && <p className="text-sm text-destructive">The card couldn't be created in this browser.</p>}
      </div>
    </div>
  );
}
