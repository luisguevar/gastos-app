const INGEST_URL = "https://gastos-app-beta-two.vercel.app/api/ingest/email";
const SENDERS = ["netinterbank.com.pe", "notificacionesbcp.com.pe", "yape.pe"];
const EVERY_MINUTES = 10;
const LOOKBACK_DAYS = 5;
const MAX_PER_RUN = 12;

function install() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty("INGEST_SECRET")) {
    throw new Error("Falta la propiedad INGEST_SECRET (Configuración del proyecto > Propiedades del script).");
  }
  if (!props.getProperty("STARTED_AT")) props.setProperty("STARTED_AT", String(Date.now()));
  uninstall();
  ScriptApp.newTrigger("syncEmails").timeBased().everyMinutes(EVERY_MINUTES).create();
  syncEmails();
}

function uninstall() {
  ScriptApp.getProjectTriggers()
    .filter((t) => t.getHandlerFunction() === "syncEmails")
    .forEach((t) => ScriptApp.deleteTrigger(t));
}

function syncEmails() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return;
  try {
    const props = PropertiesService.getScriptProperties();
    const secret = props.getProperty("INGEST_SECRET");
    const startedAt = Number(props.getProperty("STARTED_AT"));
    if (!secret || !startedAt) throw new Error("Ejecuta primero install().");

    const since = Math.max(startedAt, Date.now() - LOOKBACK_DAYS * 86400000);
    const query = "from:(" + SENDERS.join(" OR ") + ") after:" + Math.floor(since / 1000);
    const done = props.getProperties();
    const failures = [];
    let sent = 0;
    let pageToken;

    do {
      const page = Gmail.Users.Messages.list("me", { q: query, maxResults: 100, pageToken: pageToken });
      for (const item of page.messages || []) {
        if (done["m_" + item.id] || sent >= MAX_PER_RUN) continue;
        sent++;
        const error = sendMessage(item.id, secret);
        if (error) failures.push(error);
        else props.setProperty("m_" + item.id, String(Date.now()));
      }
      pageToken = page.nextPageToken;
    } while (pageToken && sent < MAX_PER_RUN);

    forgetOld(props, done);
    if (failures.length) throw new Error(failures.length + " correo(s) sin enviar. Primer error: " + failures[0]);
  } finally {
    lock.releaseLock();
  }
}

function sendMessage(id, secret) {
  try {
    const msg = Gmail.Users.Messages.get("me", id, { format: "full" });
    const header = (name) => {
      const h = (msg.payload.headers || []).find((x) => x.name.toLowerCase() === name);
      return h ? h.value : "";
    };
    const res = UrlFetchApp.fetch(INGEST_URL, {
      method: "post",
      contentType: "application/json",
      headers: { Authorization: "Bearer " + secret },
      payload: JSON.stringify({
        messageId: id,
        from: header("from"),
        subject: header("subject"),
        receivedAt: new Date(Number(msg.internalDate)).toISOString(),
        html: findBody(msg.payload, "text/html"),
        text: findBody(msg.payload, "text/plain"),
      }),
      muteHttpExceptions: true,
      followRedirects: false,
    });
    const code = res.getResponseCode();
    return code === 200 || code === 422 ? null : "HTTP " + code + " " + res.getContentText().slice(0, 200);
  } catch (e) {
    return String(e);
  }
}

function findBody(part, mimeType) {
  if (part.mimeType === mimeType && part.body && part.body.data) return decode(part);
  for (const child of part.parts || []) {
    const found = findBody(child, mimeType);
    if (found) return found;
  }
  return "";
}

function decode(part) {
  const type = (part.headers || []).find((h) => h.name.toLowerCase() === "content-type");
  const match = type && type.value.match(/charset="?([\w-]+)/i);
  const data = part.body.data;
  const bytes = typeof data === "string" ? Utilities.base64DecodeWebSafe(data) : data;
  return Utilities.newBlob(bytes).getDataAsString(match ? match[1] : "UTF-8");
}

function forgetOld(props, done) {
  const limit = Date.now() - (LOOKBACK_DAYS + 5) * 86400000;
  Object.keys(done).forEach((k) => {
    if (k.indexOf("m_") === 0 && Number(done[k]) < limit) props.deleteProperty(k);
  });
}
