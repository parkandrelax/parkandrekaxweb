/**
 * Client-side file exports (CSV / JSON). Builds the file in memory and triggers
 * a browser download — no server round-trip needed for what's already loaded.
 */

function download(filename: string, mime: string, content: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function csvCell(v: unknown): string {
  const s = v === null || v === undefined ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Download `rows` (with a header row) as a UTF-8 CSV that opens in Excel. */
export function downloadCsv(
  filename: string,
  header: string[],
  rows: unknown[][],
) {
  const body = [header, ...rows]
    .map((r) => r.map(csvCell).join(","))
    .join("\n");
  // BOM so Excel detects UTF-8 (keeps "£" intact).
  download(filename, "text/csv;charset=utf-8", "﻿" + body);
}

export function downloadJson(filename: string, data: unknown) {
  download(filename, "application/json", JSON.stringify(data, null, 2));
}

/** Stripe Dashboard deep link for a PaymentIntent / refund id. */
export function stripeDashboardUrl(id: string, mode: "test" | "live" = "test") {
  const base = "https://dashboard.stripe.com";
  const prefix = mode === "test" ? "/test" : "";
  return `${base}${prefix}/payments/${encodeURIComponent(id)}`;
}
