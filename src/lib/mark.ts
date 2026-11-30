function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function hue(seed: string): number {
  let hash = 0;
  for (const char of seed) hash = (hash * 33 + char.charCodeAt(0)) >>> 0;
  return 18 + (hash % 28);
}

export function markSvg(input: { ticker: string; name?: string }): string {
  const ticker = escapeXml((input.ticker || "•").slice(0, 4).toUpperCase());
  const label = escapeXml((input.name || "Foundry").slice(0, 32));
  const tone = hue(`${input.ticker}:${input.name ?? ""}`);
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" role="img" aria-label="${label}">
  <rect width="256" height="256" rx="28" fill="#16130f"/>
  <rect x="14" y="14" width="228" height="228" rx="20" fill="none" stroke="#e0b15a" stroke-opacity="0.45"/>
  <path d="M58 92h140l-16 78.5a18 18 0 0 1-17.6 14.5H91.6A18 18 0 0 1 74 170.5L58 92z" fill="oklch(0.68 0.2 ${tone})"/>
  <path d="M48 84h160" stroke="#f4efe4" stroke-width="8" stroke-linecap="round"/>
  <circle cx="188" cy="70" r="8" fill="#f4efe4"/>
  <text x="128" y="168" text-anchor="middle" fill="#1a100c" font-family="ui-sans-serif, sans-serif" font-size="36" font-weight="700">${ticker}</text>
</svg>`;
}
