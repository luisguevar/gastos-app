const ENTITIES: Record<string, string> = {
  nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'",
  aacute: "á", eacute: "é", iacute: "í", oacute: "ó", uacute: "ú", ntilde: "ñ", uuml: "ü",
  Aacute: "Á", Eacute: "É", Iacute: "Í", Oacute: "Ó", Uacute: "Ú", Ntilde: "Ñ", Uuml: "Ü",
  iexcl: "¡", iquest: "¿", ordm: "º", deg: "°", ndash: "–", mdash: "—", middot: "·",
};

const MAX_TEXT = 6000;

function decodeEntities(s: string): string {
  const fromCode = (code: number, raw: string) => (code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : raw);
  return s
    .replace(/&#x([0-9a-f]+);/gi, (raw, h: string) => fromCode(parseInt(h, 16), raw))
    .replace(/&#(\d+);/g, (raw, d: string) => fromCode(Number(d), raw))
    .replace(/&([a-z]+);/gi, (raw, name: string) => ENTITIES[name] ?? raw);
}

export function htmlToText(html: string): string {
  const text = html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(style|script|head|title)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/[\r\n\t]+/g, " ")
    .replace(/<br\s*\/?>|<\/(p|div|tr|li|h[1-6]|table)>/gi, "\n")
    .replace(/<\/t[dh]>/gi, " ")
    .replace(/<[^>]+>/g, "");
  return decodeEntities(text)
    .replace(/[\u00a0\u200b-\u200d\u2060\ufeff]/g, " ")
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
}

const PRIVATE_LABELS = [
  "Yapero(a)",
  "Número de celular",
  "Celular",
  "Código de usuario",
  "Código de cliente",
  "Titular del servicio",
  "Número de recibo",
  "Documento de identidad",
  "DNI",
];

export function redact(text: string): string {
  let out = text;
  for (const label of PRIVATE_LABELS) {
    const esc = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    out = out.replace(new RegExp(`^(${esc})\\s*:?[ ]*\\n?[^\\n]+$`, "gim"), "$1: [oculto]");
  }
  return out.replace(/^(hola),?\s+[^\n]+$/gim, "$1");
}

export function prepareEmailText(input: { html?: string; text?: string }): string {
  const text = input.html ? htmlToText(input.html) : (input.text ?? "");
  return redact(text).slice(0, MAX_TEXT);
}

export function amountAppears(text: string, amount: number): boolean {
  const cents = Math.round(amount * 100);
  const numbers = text.match(/\d[\d.,]*/g) ?? [];
  return numbers.some((raw) => {
    const n = raw.replace(/[.,]+$/, "");
    const dec = n.match(/[.,](\d{1,2})$/);
    const whole = (dec ? n.slice(0, -dec[0].length) : n).replace(/[.,]/g, "");
    return Number(whole) * 100 + (dec ? Number(dec[1].padEnd(2, "0")) : 0) === cents;
  });
}

export function merchantKey(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .slice(0, 80);
}

const ALLOWED_DOMAINS = ["netinterbank.com.pe", "notificacionesbcp.com.pe", "yape.pe"];

export function allowedSender(from: string): string | null {
  const address = (from.match(/<([^<>\s]+)>\s*$/)?.[1] ?? from).trim().toLowerCase();
  const domain = address.split("@")[1] ?? "";
  return ALLOWED_DOMAINS.includes(domain) ? address : null;
}
