/**
 * Recordatorio de leads sin tomar (cron horario).
 * ClaimStatus=Abierta, creados hace más de REMINDER_HOURS (default 6) y sin
 * línea "Recordatorio enviado" en Historial → mail al socio + línea en Historial.
 */
import {
  leadSnapshot,
  makeClaimToken,
  leadPageBase,
  mailConfigured,
  propText,
  formatHistorialLine,
  resendSend,
  escapeHtml,
  patchPage,
  notionHeaders,
} from "./mail.js";

export const REMINDER_MARKER = "Recordatorio enviado";
const MAX_PER_RUN = 20;

function reminderHours(env) {
  const n = Number(env.REMINDER_HOURS);
  return Number.isFinite(n) && n > 0 ? n : 6;
}

async function queryStale(env, beforeIso) {
  const results = [];
  let cursor;
  do {
    const body = {
      page_size: 100,
      filter: {
        and: [
          { property: "ClaimStatus", select: { equals: "Abierta" } },
          { timestamp: "created_time", created_time: { before: beforeIso } },
        ],
      },
    };
    if (cursor) body.start_cursor = cursor;
    const res = await fetch(
      `https://api.notion.com/v1/databases/${env.NOTION_DATABASE_ID}/query`,
      { method: "POST", headers: notionHeaders(env), body: JSON.stringify(body) }
    );
    const data = await res.json();
    if (!res.ok) throw new Error(`Notion query failed: ${JSON.stringify(data)}`);
    results.push(...(data.results || []));
    cursor = data.has_more ? data.next_cursor : undefined;
  } while (cursor);
  return results;
}

function reminderHtml(lead, ctaUrl, hours) {
  const rows = [
    ["Email", lead.email],
    ["Teléfono", lead.phone],
    ["Tipo", lead.categoria],
    ["Qué busco", lead.need],
    ["Plan", lead.plan],
    ["Código", lead.codigo],
  ]
    .filter(([, v]) => v)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 10px;color:#8ba3c7;font-size:12px;text-transform:uppercase;">${escapeHtml(k)}</td><td style="padding:6px 10px;color:#f5f5f7;font-weight:600;">${escapeHtml(v)}</td></tr>`
    )
    .join("");
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"></head>
<body style="margin:0;padding:32px 16px;background:#05080f;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
  <div style="max-width:560px;margin:0 auto;background:#0a1224;border:1px solid rgba(96,165,250,0.32);border-radius:20px;padding:32px;text-align:center;">
    <p style="margin:0 0 12px;font-size:12px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#f59e0b;">Recordatorio · lead sin tomar</p>
    <h1 style="margin:0 0 8px;font-size:32px;color:#fff;">${escapeHtml(lead.name || "Lead")}</h1>
    <p style="margin:0 0 20px;color:#94a3b8;font-size:14px;">Lleva más de ${hours} h abierto y nadie lo tomó.</p>
    <table role="presentation" style="margin:0 auto 24px;text-align:left;">${rows}</table>
    ${
      ctaUrl
        ? `<a href="${escapeHtml(ctaUrl)}" style="display:inline-block;padding:16px 32px;background:#fff;color:#000;text-decoration:none;border-radius:12px;font-weight:700;">Ver lead</a>`
        : ""
    }
  </div>
</body></html>`;
}

/**
 * @returns {Promise<{ok:boolean, checked?:number, sent?:number, errors?:string[], skipped?:string}>}
 */
export async function runLeadReminders(env, now = new Date()) {
  if (!env.NOTION_TOKEN || !env.NOTION_DATABASE_ID) {
    return { ok: false, skipped: "notion_not_configured" };
  }
  if (!mailConfigured(env)) return { ok: true, skipped: "mail_not_configured" };
  const to = String(env.MAIL_SOCIO_EMAIL || "").trim();
  if (!to) return { ok: true, skipped: "no_socio_email" };

  const hours = reminderHours(env);
  const beforeIso = new Date(now.getTime() - hours * 3600 * 1000).toISOString();
  const pages = await queryStale(env, beforeIso);

  const errors = [];
  let sent = 0;
  let checked = 0;

  for (const page of pages) {
    if (sent >= MAX_PER_RUN) break;
    const hist = propText(page, "Historial");
    if (hist.toLowerCase().includes(REMINDER_MARKER.toLowerCase())) continue;
    const lead = leadSnapshot(page);
    // Ignorar filas vacías y leads ya asignados
    if (!(lead.name.trim() || lead.email.trim()) || lead.assignedTo) continue;
    checked += 1;

    try {
      const tok = await makeClaimToken(env, lead.pageId, "Socio", "view");
      const url = `${leadPageBase(env)}#t=${encodeURIComponent(tok)}`;
      await resendSend(env, {
        to,
        subject: `Recordatorio: lead sin tomar — ${lead.name || lead.email}`,
        html: reminderHtml(lead, url, hours),
      });
      const line = formatHistorialLine("Sistema", REMINDER_MARKER);
      let next = hist ? `${hist}\n${line}` : line;
      // Notion limita rich_text; si se pasa, conservar el final (donde está el marker)
      if (next.length > 1900) next = next.slice(next.length - 1900);
      await patchPage(env, lead.pageId, {
        Historial: { rich_text: [{ type: "text", text: { content: next } }] },
      });
      sent += 1;
    } catch (err) {
      errors.push(`${lead.pageId}: ${String(err.message || err)}`);
    }
  }

  return { ok: errors.length === 0, checked, sent, errors };
}
