import { daysAgoInLima, startOfMonthInLima, todayInLima } from "@/lib/date";
import type { ExpenseFilters } from "@/lib/queries";

export type ConsumosFilterValues = {
  tipo: string;
  q: string;
  cat: string;
  etiquetas: string[];
  tagMode: string;
  pago: string;
  persona: string;
  estado: string;
  periodo: string;
  from: string;
  to: string;
};

export const PERIODO_LABEL: Record<string, string> = {
  hoy: "Hoy",
  semana: "Última semana",
  mes: "Este mes",
  todo: "Todo el histórico",
  rango: "Rango personalizado",
};

export function periodRange(periodo: string, from: string, to: string): { from?: string; to?: string } {
  const today = todayInLima();
  switch (periodo) {
    case "hoy":
      return { from: today, to: today };
    case "semana":
      return { from: daysAgoInLima(6), to: today };
    case "todo":
      return {};
    case "rango":
      return { from: from || undefined, to: to || undefined };
    case "mes":
    default:
      return { from: startOfMonthInLima(), to: today };
  }
}

export function buildFilters(v: ConsumosFilterValues): ExpenseFilters {
  const range = periodRange(v.periodo, v.from, v.to);
  const isLoan = v.tipo === "gastos" ? false : v.tipo === "prestamos" ? true : undefined;
  const paid = v.estado === "pagados" ? true : v.estado === "pendientes" ? false : undefined;
  return {
    dateFrom: range.from,
    dateTo: range.to,
    search: v.q || undefined,
    categoryId: v.cat || undefined,
    tagIds: v.etiquetas.length ? v.etiquetas : undefined,
    tagMode: v.tagMode === "all" ? "all" : "any",
    paymentTypeId: v.pago || undefined,
    personId: v.persona || undefined,
    isLoan,
    paid,
  };
}

export function parseFilters(sp: Record<string, string | undefined>): ConsumosFilterValues {
  const tipo = sp.tipo === "gastos" || sp.tipo === "prestamos" ? sp.tipo : "todos";
  const etiquetas = (sp.etiqueta ?? "").split(",").map((x) => x.trim()).filter(Boolean);
  const estado = sp.estado === "pagados" || sp.estado === "pendientes" ? sp.estado : "";
  return {
    tipo,
    q: sp.q?.trim() ?? "",
    cat: sp.cat ?? "",
    etiquetas,
    tagMode: sp.tagmode === "all" ? "all" : "any",
    pago: sp.pago ?? "",
    persona: sp.persona ?? "",
    estado,
    periodo: sp.periodo ?? "mes",
    from: sp.from ?? "",
    to: sp.to ?? "",
  };
}

export function filtersToUrl(v: ConsumosFilterValues, page: number): string {
  const p = new URLSearchParams();
  if (v.tipo && v.tipo !== "todos") p.set("tipo", v.tipo);
  if (v.q) p.set("q", v.q);
  if (v.cat) p.set("cat", v.cat);
  if (v.etiquetas.length) p.set("etiqueta", v.etiquetas.join(","));
  if (v.tagMode === "all") p.set("tagmode", "all");
  if (v.pago) p.set("pago", v.pago);
  if (v.persona) p.set("persona", v.persona);
  if (v.estado) p.set("estado", v.estado);
  if (v.periodo && v.periodo !== "mes") p.set("periodo", v.periodo);
  if (v.periodo === "rango") {
    if (v.from) p.set("from", v.from);
    if (v.to) p.set("to", v.to);
  }
  if (page > 1) p.set("page", String(page));
  const s = p.toString();
  return s ? `/expenses?${s}` : "/expenses";
}
