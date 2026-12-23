export const DAILY_ANALYSIS_STORAGE_KEY = "brocheck.last-analysis-day";

/** Uses the visitor's local calendar day, so the allowance resets at local midnight. */
export function localDayKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function hasUsedAnalysisToday(storedDay: string | null, today: string): boolean {
  return storedDay !== null && storedDay === today;
}
