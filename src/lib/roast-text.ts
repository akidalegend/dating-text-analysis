/** Replaces the match's name with "your match", so a card made for sharing never names them. */
export function removeName(text: string, name: string): string {
  const full = name.trim();
  const first = full.split(/\s+/)[0] ?? "";
  let out = text;
  for (const n of new Set([full, first])) {
    if (n.length < 2) continue;
    const escaped = n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    out = out.replace(new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, "gu"), (_m, offset: number, whole: string) =>
      /(^|[.!?]\s+)$/.test(whole.slice(0, offset)) ? "Your match" : "your match",
    );
  }
  return out;
}
