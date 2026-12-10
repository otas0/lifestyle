import type { Recommendation } from "./types";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function icsDate(d: Date) {
  return (
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}` +
    `T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`
  );
}

export function buildIcs(plan: Recommendation, city?: string): string {
  const now = new Date();
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Lifestyle Plan//EN",
    "CALSCALE:GREGORIAN",
  ];

  plan.cards.forEach((card, cardIndex) => {
    card.items.forEach((item, itemIndex) => {
      const start = new Date(now);
      start.setDate(now.getDate() + cardIndex + itemIndex);
      start.setHours(card.id === "recover" ? 21 : card.id === "eat" ? 12 : 18, 0, 0, 0);
      const end = new Date(start);
      end.setMinutes(end.getMinutes() + 40);
      const uid = `${card.id}-${itemIndex}-${start.getTime()}@plan.local`;
      lines.push(
        "BEGIN:VEVENT",
        `UID:${uid}`,
        `DTSTAMP:${icsDate(now)}`,
        `DTSTART:${icsDate(start)}`,
        `DTEND:${icsDate(end)}`,
        `SUMMARY:${card.label}: ${item.label}`,
        `DESCRIPTION:${plan.title}${city ? ` · ${city}` : ""}`,
        "END:VEVENT",
      );
    });
  });

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

export function downloadText(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadIcs(plan: Recommendation, city?: string) {
  downloadText("week-plan.ics", buildIcs(plan, city), "text/calendar;charset=utf-8");
}

export function printPlan(plan: Recommendation) {
  const html = `<!doctype html><html><head><title>${plan.title}</title>
  <style>
    body{font-family:Helvetica,Arial,sans-serif;color:#111;margin:40px;line-height:1.5}
    h1{font-size:22px;font-weight:500;margin:0 0 8px}
    p{color:#666;margin:0 0 24px}
    h2{font-size:16px;margin:24px 0 8px;border-top:1px solid #ddd;padding-top:16px}
    li{margin:6px 0}
    @media print{body{margin:16px}}
  </style></head><body>
  <h1>${plan.title}</h1><p>${plan.why}</p>
  ${plan.cards
    .map(
      (c) =>
        `<h2>${c.label} — ${c.headline}</h2><ul>${c.items
          .map((i) => `<li>${i.label}</li>`)
          .join("")}</ul>`,
    )
    .join("")}
  ${
    plan.shopping.length
      ? `<h2>Shopping</h2><ul>${plan.shopping.map((s) => `<li>${s}</li>`).join("")}</ul>`
      : ""
  }
  <script>window.onload=()=>window.print()</script>
  </body></html>`;
  const w = window.open("", "_blank", "noopener,noreferrer");
  if (!w) return false;
  w.document.write(html);
  w.document.close();
  return true;
}

export function openNearbyMarkets(hint?: string) {
  const place = hint?.trim();
  if (place) {
    const q = encodeURIComponent(`${place} grocery OR supermarket OR market`);
    window.open(`https://www.google.com/maps/search/?api=1&query=${q}`, "_blank");
    return;
  }
  window.open("https://www.google.com/maps/search/grocery+OR+supermarket+near+me", "_blank");
}
