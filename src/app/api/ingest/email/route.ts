import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { allowedSender } from "@/lib/ingest/email-text";
import { processEmail } from "@/lib/ingest/process-email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MAX_BODY = 1_000_000;

function sameSecret(a: string, b: string): boolean {
  const hash = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(hash(a), hash(b));
}

export async function POST(request: Request) {
  const secret = process.env.INGEST_SECRET ?? "";
  const given = request.headers.get("authorization")?.replace(/^Bearer /, "") ?? "";
  if (secret.length < 24 || !sameSecret(given, secret)) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const userId = process.env.INGEST_USER_ID;
  if (!userId || !process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: "Faltan variables de entorno en el servidor" }, { status: 500 });
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY) return NextResponse.json({ error: "Correo demasiado grande" }, { status: 413 });
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }
  const field = (k: string) => (body && typeof body[k] === "string" ? (body[k] as string) : "");

  const messageId = field("messageId");
  const receivedAt = new Date(field("receivedAt"));
  if (!/^[\w-]{6,64}$/.test(messageId) || Number.isNaN(receivedAt.getTime()) || (!field("html") && !field("text"))) {
    return NextResponse.json({ error: "Datos incompletos" }, { status: 400 });
  }
  const sender = allowedSender(field("from"));
  if (!sender) return NextResponse.json({ error: "Remitente no permitido" }, { status: 422 });

  try {
    const result = await processEmail(createAdminClient(), userId, {
      messageId,
      sender,
      subject: field("subject").slice(0, 300),
      receivedOn: receivedAt.toLocaleDateString("en-CA", { timeZone: "America/Lima" }),
      html: field("html") || undefined,
      text: field("text") || undefined,
    });
    return NextResponse.json({ result });
  } catch (e) {
    console.error("ingest/email:", e instanceof Error ? e.message : "error desconocido");
    return NextResponse.json({ error: "No se pudo procesar; se reintentará" }, { status: 502 });
  }
}
