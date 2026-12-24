const TIMEOUT_MS = 4000;

function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function sane(n: unknown): number | null {
  const v = Number(n);
  return Number.isFinite(v) && v >= 1 && v <= 20 ? v : null;
}

export function lastRateFromBcrp(body: string): number | null {
  try {
    const json = JSON.parse(body) as { periods?: { values?: string[] }[] };
    const periods = json.periods ?? [];
    for (let i = periods.length - 1; i >= 0; i--) {
      const v = sane(periods[i].values?.[0]);
      if (v !== null) return v;
    }
  } catch {}
  return null;
}

export async function fetchUsdRate(date: string): Promise<number | null> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  try {
    const url = `https://estadisticas.bcrp.gob.pe/estadisticas/series/api/PD04640PD/json/${addDays(date, -12)}/${date}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS), next: { revalidate: 3600 } });
    if (res.ok) {
      const rate = lastRateFromBcrp(await res.text());
      if (rate !== null) return rate;
    }
  } catch {}
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/USD", {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      next: { revalidate: 3600 },
    });
    if (res.ok) {
      const json = (await res.json()) as { rates?: { PEN?: number } };
      return sane(json.rates?.PEN);
    }
  } catch {}
  return null;
}
