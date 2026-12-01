/**
 * Lead alerts by email (Resend) + claim links — replaces WhatsApp.
 * Sin RESEND_API_KEY / mails: no-op (Notion sigue OK).
 */

export const PIPELINE_STEPS = [
  "Tomado",
  "Contactado",
  "Negociación",
  "Seguimiento",
  "Cerrado",
  "Perdido",
];

function mailConfigured(env) {
  return Boolean(env.RESEND_API_KEY && String(env.MAIL_SOCIO_EMAIL || "").trim());
}

function recipients(env) {
  const list = [];
  const socio = String(env.MAIL_SOCIO_EMAIL || "").trim();
  const closer = String(env.MAIL_CLOSER_EMAIL || "").trim();
  if (socio) list.push({ role: "Socio", email: socio });
  if (closer) list.push({ role: "Closer", email: closer });
  return list;
}

function propText(page, key) {
  const p = page?.properties?.[key];
  if (!p) return "";
  if (p.type === "title") return (p.title || []).map((t) => t.plain_text).join("");
  if (p.type === "rich_text") return (p.rich_text || []).map((t) => t.plain_text).join("");
  if (p.type === "email") return p.email || "";
  if (p.type === "phone_number") return p.phone_number || "";
  if (p.type === "url") return p.url || "";
  if (p.type === "select") return p.select?.name || "";
  if (p.type === "date") return p.date?.start || "";
  if (p.type === "checkbox") return p.checkbox ? "sí" : "no";
  return "";
}

function leadSnapshot(page, extra = {}) {
  const estado = propText(page, "Estado") || extra.estado || "Lead nuevo";
  const hasMeeting =
    estado === "Reunión agendada" || Boolean(extra.meet || propText(page, "Link Meet"));
  return {
    pageId: page.id,
    name: propText(page, "Nombre") || extra.name || "",
    email: propText(page, "Email") || extra.email || "",
    phone: propText(page, "Teléfono") || extra.phone || "",
    categoria: propText(page, "Categoría") || extra.categoria || "",
    need: propText(page, "Qué busco") || extra.need || "",
    plan: propText(page, "Plan") || extra.plan || "",
    billing: propText(page, "Facturación") || extra.billing || "",
    estado,
    codigo: propText(page, "Código") || extra.codigo || "",
    meet: propText(page, "Link Meet") || extra.meet || "",
    fecha: propText(page, "Fecha reunión") || extra.fecha || "",
    hasMeeting,
    claimStatus: propText(page, "ClaimStatus") || "Abierta",
    assignedTo: propText(page, "AssignedTo") || "",
    pipeline: propText(page, "Pipeline") || "",
    historial: parseHistorial(propText(page, "Historial")),
    createdAt: page.created_time || extra.createdAt || "",
  };
}

function parseHistorial(raw) {
  return String(raw || "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

function formatHistorialLine(role, stage) {
  const when = new Date().toISOString().replace("T", " ").slice(0, 16);
  return `${when} UTC · ${role} · ${stage}`;
}

async function appendHistorial(env, page, role, stage) {
  const prev = propText(page, "Historial");
  const line = formatHistorialLine(role, stage);
  const next = prev ? `${prev}\n${line}` : line;
  const props = {
    Historial: { rich_text: [{ type: "text", text: { content: next.slice(0, 1900) } }] },
  };
  if (PIPELINE_STEPS.includes(stage)) {
    props.Pipeline = { select: { name: stage } };
  }
  await patchPage(env, page.id, props);
  // Sin 2º GET a Notion: devolvemos el historial ya armado
  return {
    pipeline: PIPELINE_STEPS.includes(stage) ? stage : propText(page, "Pipeline"),
    historial: parseHistorial(next.slice(0, 1900)),
  };
}

function notionHeaders(env) {
  return {
    Authorization: `Bearer ${env.NOTION_TOKEN}`,
    "Notion-Version": "2022-06-28",
    "Content-Type": "application/json",
  };
}

async function fetchPage(env, pageId) {
  const res = await fetch(`https://api.notion.com/v1/pages/${pageId}`, {
    headers: notionHeaders(env),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(JSON.stringify(data));
  return data;
}

async function patchPage(env, pageId, properties) {
  const res = await fetch(`https://api.notion.com/v1/pages/${pageId}`, {
    method: "PATCH",
    headers: notionHeaders(env),
    body: JSON.stringify({ properties }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(JSON.stringify(data));
  return data;
}

/** Base64url helpers (Workers + Node) */
function b64urlEncode(bytes) {
  let bin = "";
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  for (let i = 0; i < arr.length; i++) bin += String.fromCharCode(arr[i]);
  const b64 = btoa(bin);
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function b64urlDecode(str) {
  const pad = "=".repeat((4 - (str.length % 4)) % 4);
  const b64 = (str + pad).replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function hmacSign(secret, message) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return b64urlEncode(new Uint8Array(sig));
}

export async function makeClaimToken(env, pageId, role, action) {
  const secret = env.CLAIM_SECRET || env.RESEND_API_KEY || "dev-claim-secret";
  const exp = Date.now() + 1000 * 60 * 60 * 72; // 72h
  const payload = `${pageId}|${role}|${action}|${exp}`;
  const sig = await hmacSign(secret, payload);
  return b64urlEncode(new TextEncoder().encode(`${payload}|${sig}`));
}

async function verifyClaimToken(env, token) {
  try {
    const raw = new TextDecoder().decode(b64urlDecode(token));
    const parts = raw.split("|");
    if (parts.length !== 5) return null;
    const [pageId, role, action, expStr, sig] = parts;
    const exp = Number(expStr);
    if (!pageId || !role || !action || !exp || Date.now() > exp) return null;
    const secret = env.CLAIM_SECRET || env.RESEND_API_KEY || "dev-claim-secret";
    const expect = await hmacSign(secret, `${pageId}|${role}|${action}|${exp}`);
    if (sig !== expect) return null;
    if (role !== "Socio" && role !== "Closer") return null;
    if (action !== "tomar" && action !== "notar" && action !== "view") return null;
    return { pageId, role, action };
  } catch {
    return null;
  }
}

function publicBase(env, requestUrl) {
  if (env.PUBLIC_BASE_URL) return String(env.PUBLIC_BASE_URL).replace(/\/$/, "");
  if (requestUrl) {
    try {
      const u = new URL(requestUrl);
      return `${u.protocol}//${u.host}`;
    } catch {
      /* ignore */
    }
  }
  return "https://api.visualshift.site";
}

/** URL de la ficha web (preview o prod). */
function leadPageBase(env) {
  if (env.LEAD_PAGE_URL) return String(env.LEAD_PAGE_URL).replace(/\/$/, "");
  return "https://visualshift.site/lead.html";
}

function escapeHtml(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function leadFactRows(lead) {
  return [
    ["Email", lead.email],
    ["Teléfono", lead.phone],
    ["Tipo", lead.categoria],
    ["Qué busco", lead.need],
    ["Plan", lead.plan],
    ["Facturación", lead.billing],
    ["Estado", lead.estado],
    ["Código", lead.codigo],
    ["Fecha", lead.fecha],
    ["Meet", lead.meet],
  ].filter(([, v]) => v);
}

function leadFactsTableHtml(lead) {
  return leadFactRows(lead)
    .map(
      ([k, v]) =>
        `<tr>
          <td style="padding:10px 12px;color:#8ba3c7;font-size:12px;letter-spacing:0.04em;text-transform:uppercase;border-bottom:1px solid rgba(255,255,255,0.06);width:34%;">${escapeHtml(k)}</td>
          <td style="padding:10px 12px;color:#f5f5f7;font-size:14px;font-weight:600;border-bottom:1px solid rgba(255,255,255,0.06);">${escapeHtml(v)}</td>
        </tr>`
    )
    .join("");
}

function displayCategoria(lead) {
  const c = String(lead?.categoria || "").trim();
  if (/^plan$/i.test(c)) return "Suscripción";
  if (/cotiz/i.test(c)) return "Cotización";
  return c;
}

/** Líneas del aviso: categoría · qué busca · (suscripción) facturación [/ plan] */
function leadSummaryLines(lead) {
  const lines = [];
  const cat = displayCategoria(lead);
  if (cat) lines.push(cat);
  if (lead?.need) lines.push(lead.need);
  const isSub = /^plan$/i.test(String(lead?.categoria || "")) || cat === "Suscripción";
  if (isSub) {
    if (lead?.billing) lines.push(lead.billing);
    if (lead?.plan) lines.push(lead.plan);
  }
  return lines;
}

const LOGO_URL = "https://visualshift.site/assets/img/logo-horizontal.png";

function nameHeadlineHtml(fullName) {
  const raw = String(fullName || "Lead").trim() || "Lead";
  return `<span style="color:#ffffff;">${escapeHtml(raw)}</span>`;
}

function socialIconHtml(href, iconUrl, label) {
  return `<a href="${href}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(label)}" style="display:inline-block;width:44px;height:44px;margin:0 6px;border-radius:50%;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);text-align:center;line-height:44px;text-decoration:none;">
    <img src="${iconUrl}" width="18" height="18" alt="" style="display:inline-block;vertical-align:middle;border:0;">
  </a>`;
}

function socialFooterHtml() {
  return `${socialIconHtml("https://www.instagram.com/visual_shift_/", "https://cdn.simpleicons.org/instagram/c8c8c8", "Instagram")}
    ${socialIconHtml("https://www.facebook.com/visualshiftt", "https://cdn.simpleicons.org/facebook/c8c8c8", "Facebook")}
    ${socialIconHtml("https://www.tiktok.com/@visual_shift_", "https://cdn.simpleicons.org/tiktok/c8c8c8", "TikTok")}`;
}

/** Shell HTML dark · look Visual Shift (inline, email-safe). */
function brandEmailHtml({ lead, ctaUrl, ctaLabel }) {
  const cta = ctaUrl
    ? `<a href="${escapeHtml(ctaUrl)}" style="display:inline-block;width:100%;max-width:420px;box-sizing:border-box;padding:1.35rem 2rem;background:#ffffff;color:#000000;text-decoration:none;border-radius:14px;font-weight:750;font-size:1.25rem;letter-spacing:-0.04em;line-height:1.2;text-align:center;box-shadow:0 22px 50px rgba(0,0,0,0.45);">${escapeHtml(ctaLabel || "Ver lead")}</a>`
    : "";

  const meta = leadSummaryLines(lead)
    .map(
      (t) =>
        `<span style="display:inline-block;margin:8px 7px;padding:14px 22px;border-radius:14px;border:1px solid rgba(96,165,250,0.4);background:rgba(46,138,221,0.14);color:#e0f2fe;font-size:17px;font-weight:650;letter-spacing:-0.01em;">${escapeHtml(t)}</span>`
    )
    .join("");

  const preheader = `Tenemos un nuevo lead${lead?.codigo ? ` · ${lead.codigo}` : ""}`;

  return `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(preheader)}</title></head>
<body style="margin:0;padding:0;background:#05080f;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#05080f;width:100%;">
    <tr><td align="center" style="padding:0;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:720px;width:100%;background:#05080f;">
        <tr><td style="padding:40px 28px 28px;text-align:center;">
          <img src="${LOGO_URL}" width="220" height="auto" alt="Visual Shift" style="display:inline-block;width:220px;max-width:70%;height:auto;border:0;">
        </td></tr>
        <tr><td style="padding:8px 28px 48px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%;background:linear-gradient(165deg,#123050 0%,#0a1224 42%,#060a14 100%);border:1px solid rgba(96,165,250,0.32);border-radius:28px;">
            <tr><td style="padding:48px 36px 44px;text-align:center;">
              <p style="margin:0 0 18px;font-size:12px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#2e8add;">Hay un nuevo lead</p>
              <h1 style="margin:0 0 32px;font-size:76px;line-height:1.02;letter-spacing:-0.06em;font-weight:750;white-space:nowrap;">${nameHeadlineHtml(lead?.name || "Lead")}</h1>
              ${meta ? `<div style="margin:0 0 40px;">${meta}</div>` : `<div style="height:12px;"></div>`}
              ${cta ? `<div style="margin:0 0 8px;">${cta}</div>` : ""}
            </td></tr>
          </table>
        </td></tr>
        <tr><td style="padding:8px 28px 48px;text-align:center;">
          <p style="margin:0 0 18px;font-size:12px;font-weight:400;letter-spacing:-0.03em;text-transform:uppercase;color:rgba(255,255,255,0.4);font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;">© 2026 Visual Shift</p>
          <div style="line-height:44px;">${socialFooterHtml()}</div>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}

async function buildLeadAlertHtml(env, lead, role) {
  const viewTok = await makeClaimToken(env, lead.pageId, role, "view");
  // Hash (#t=): `serve` a veces traga ?t= en estáticos
  const pageUrl = `${leadPageBase(env)}#t=${encodeURIComponent(viewTok)}`;
  return brandEmailHtml({
    lead,
    ctaUrl: pageUrl,
    ctaLabel: "Ver lead",
  });
}

function leadAlertSubject(lead) {
  const code = String(lead?.codigo || "").trim();
  if (code) return `Tenemos un nuevo lead — ${code}`;
  return "Tenemos un nuevo lead";
}

async function nextReunionCodigo(env) {
  const db = env.NOTION_DATABASE_ID;
  if (!db) return "REUNION #0001";
  let cursor = undefined;
  let max = 0;
  do {
    const res = await fetch(`https://api.notion.com/v1/databases/${db}/query`, {
      method: "POST",
      headers: notionHeaders(env),
      body: JSON.stringify({
        page_size: 100,
        start_cursor: cursor,
        filter: { property: "Código", rich_text: { is_not_empty: true } },
      }),
    });
    const data = await res.json();
    if (!res.ok) break;
    for (const page of data.results || []) {
      const text =
        page.properties?.["Código"]?.rich_text?.map((t) => t.plain_text).join("") || "";
      const m = String(text).match(/REUNI[OÓ]N\s*#\s*(\d+)/i);
      if (m) max = Math.max(max, Number(m[1]));
    }
    cursor = data.has_more ? data.next_cursor : undefined;
  } while (cursor);
  return `REUNION #${String(max + 1).padStart(4, "0")}`;
}

/** Asegura Código en el lead antes del mail (para el asunto). */
async function ensureLeadCodigo(env, page) {
  const existing = propText(page, "Código");
  if (existing) return { page, codigo: existing };
  const codigo = await nextReunionCodigo(env);
  await patchPage(env, page.id, {
    Código: { rich_text: [{ type: "text", text: { content: codigo } }] },
  });
  const fresh = await fetchPage(env, page.id);
  return { page: fresh, codigo };
}

async function resendSend(env, { to, subject, html }) {
  const from = env.MAIL_FROM || "Visual Shift <onboarding@resend.dev>";
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from, to: [to], subject, html }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.message || JSON.stringify(data));
  }
  return data;
}

async function sendLeadAlertToRecipients(env, lead) {
  const list = recipients(env);
  const results = [];
  const subject = leadAlertSubject(lead);
  for (const r of list) {
    try {
      const html = await buildLeadAlertHtml(env, lead, r.role);
      await resendSend(env, { to: r.email, subject, html });
      results.push({ role: r.role, ok: true });
    } catch (err) {
      results.push({ role: r.role, ok: false, error: String(err.message || err) });
    }
  }
  return results;
}

async function claimLead(env, page, role) {
  const status = propText(page, "ClaimStatus") || "Abierta";
  if (status === "Tomada") {
    return { ok: false, reason: "taken", assignedTo: propText(page, "AssignedTo") };
  }
  if (status === "Sin dueño") {
    return { ok: false, reason: "orphan" };
  }
  const now = new Date().toISOString();
  const prevHist = propText(page, "Historial");
  const line = formatHistorialLine(role, "Tomado");
  const hist = prevHist ? `${prevHist}\n${line}` : line;
  await patchPage(env, page.id, {
    ClaimStatus: { select: { name: "Tomada" } },
    AssignedTo: { select: { name: role } },
    ClaimedAt: { date: { start: now } },
    Pipeline: { select: { name: "Tomado" } },
    Historial: { rich_text: [{ type: "text", text: { content: hist.slice(0, 1900) } }] },
  });
  return { ok: true, assignedTo: role };
}

/** Roles que ya pasaron el lead, leídos del Historial (`… · Nombre · No tomó [Socio]`). */
function declinedRolesFromHistorial(raw) {
  const set = new Set();
  for (const line of parseHistorial(raw)) {
    const tagged = line.match(/·\s*No tomó\s*\[(Socio|Closer)\]\s*$/i);
    if (tagged) {
      set.add(tagged[1][0].toUpperCase() + tagged[1].slice(1).toLowerCase());
      continue;
    }
    // legacy: actor era literalmente Socio|Closer
    const parts = line.split("·").map((s) => s.trim());
    if (parts.length >= 3 && /^No tomó$/i.test(parts[parts.length - 1])) {
      const who = parts[parts.length - 2];
      if (who === "Socio" || who === "Closer") set.add(who);
    }
  }
  return set;
}

async function declineLead(env, page, role, actor) {
  const who = String(actor || role || "").trim() || role;
  const prevHist = propText(page, "Historial");
  const declined = declinedRolesFromHistorial(prevHist);
  if (role === "Socio" || role === "Closer") declined.add(role);

  const line = formatHistorialLine(who, `No tomó [${role}]`);
  const hist = prevHist ? `${prevHist}\n${line}` : line;

  const hasCloser = Boolean(String(env.MAIL_CLOSER_EMAIL || "").trim());
  const allDeclined = hasCloser
    ? declined.has("Socio") && declined.has("Closer")
    : declined.has("Socio") || declined.has(role);

  const props = {
    Historial: { rich_text: [{ type: "text", text: { content: hist.slice(0, 1900) } }] },
  };
  if (allDeclined) {
    props.ClaimStatus = { select: { name: "Sin dueño" } };
  }

  await patchPage(env, page.id, props);
  return { ok: true, orphan: allDeclined, historial: parseHistorial(hist.slice(0, 1900)) };
}

async function notifyOthersEmail(env, lead, exceptRole, subject, html) {
  for (const r of recipients(env)) {
    if (exceptRole && r.role === exceptRole) continue;
    try {
      await resendSend(env, { to: r.email, subject, html });
    } catch (err) {
      console.warn("[mail] notify other failed", r.role, err.message || err);
    }
  }
}

function htmlPage(title, body) {
  return new Response(
    `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title></head><body style="font-family:Segoe UI,Roboto,sans-serif;background:#0b1220;color:#e2e8f0;padding:40px 20px;"><div style="max-width:480px;margin:0 auto;background:#111827;border-radius:16px;padding:28px;border:1px solid #1e293b;"><h1 style="font-size:1.25rem;margin:0 0 12px;">${escapeHtml(title)}</h1><div style="color:#94a3b8;line-height:1.5;">${body}</div></div></body></html>`,
    { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } }
  );
}

/**
 * GET /claim?t=TOKEN
 */
export async function handleClaimRequest(request, env) {
  const url = new URL(request.url);
  const token = url.searchParams.get("t") || "";
  const parsed = await verifyClaimToken(env, token);
  if (!parsed) {
    return htmlPage("Link inválido", "<p>Este enlace expiró o no es válido.</p>");
  }

  let page;
  try {
    page = await fetchPage(env, parsed.pageId);
  } catch {
    return htmlPage("Lead no encontrado", "<p>No encontramos ese lead en Notion.</p>");
  }

  const lead = leadSnapshot(page);
  const { role, action } = parsed;

  if (action === "tomar") {
    const result = await claimLead(env, page, role);
    if (!result.ok) {
      return htmlPage(
        "Lead ya no disponible",
        result.reason === "taken"
          ? `<p>Este lead ya lo tomó <strong>${escapeHtml(result.assignedTo)}</strong>.</p><p>${escapeHtml(lead.name)} · ${escapeHtml(lead.email)}</p>`
          : `<p>Este lead quedó sin dueño / cerrado.</p>`
      );
    }
    return htmlPage(
      "Lead a tu cargo",
      `<p>Quedó a cargo de <strong>${escapeHtml(role)}</strong>.</p><p><strong>${escapeHtml(lead.name)}</strong> · ${escapeHtml(lead.email)}<br>Tel: ${escapeHtml(lead.phone || "—")}${lead.meet ? `<br>Meet: ${escapeHtml(lead.meet)}` : ""}${lead.codigo ? `<br>${escapeHtml(lead.codigo)}` : ""}</p>`
    );
  }

  if (action === "notar") {
    const result = await declineLead(env, page, role, role);
    return htmlPage(
      "Marcado: no tomar",
      `<p>Registramos que <strong>${escapeHtml(role)}</strong> no toma el lead <strong>${escapeHtml(lead.name)}</strong>.</p>${
        result.orphan ? "<p>El lead quedó sin dueño.</p>" : ""
      }`
    );
  }

  if (action === "view") {
    const dest = `${leadPageBase(env)}#t=${encodeURIComponent(token)}`;
    return Response.redirect(dest, 302);
  }

  return htmlPage("Acción desconocida", "<p>No se pudo procesar.</p>");
}

function jsonRes(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    // CORS lo aplica worker.js (origin reflejado + credentials); nunca "*".
    headers: { "Content-Type": "application/json" },
  });
}

/** GET /lead?t=viewToken → ficha JSON para lead.html */
export async function handleLeadDataRequest(request, env) {
  const url = new URL(request.url);
  const token = url.searchParams.get("t") || "";
  const parsed = await verifyClaimToken(env, token);
  if (!parsed || parsed.action !== "view") {
    return jsonRes({ error: "Token inválido o expirado" }, 403);
  }
  let page;
  try {
    page = await fetchPage(env, parsed.pageId);
  } catch {
    return jsonRes({ error: "Lead no encontrado" }, 404);
  }
  const lead = leadSnapshot(page);
  return jsonRes({
    ok: true,
    lead: {
      ...lead,
      role: parsed.role,
      canClaim: lead.claimStatus === "Abierta",
    },
  });
}

function normalizeActorName(raw) {
  const s = String(raw || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
  if (s.length < 3 || !/\s/.test(s)) return "";
  return s;
}

/** POST /lead-action { t, action: tomar|notar, actor: "Nombre Apellido" } */
export async function handleLeadActionRequest(request, env) {
  let body;
  try {
    body = await request.json();
  } catch {
    return jsonRes({ error: "JSON inválido" }, 400);
  }
  const token = String(body.t || "");
  const action = String(body.action || "");
  const parsed = await verifyClaimToken(env, token);
  if (!parsed || parsed.action !== "view") {
    return jsonRes({ error: "Token inválido" }, 403);
  }
  if (action !== "tomar" && action !== "notar") {
    return jsonRes({ error: "Acción inválida" }, 400);
  }

  const actor = normalizeActorName(body.actor || body.name);
  if (!actor) {
    return jsonRes({ error: "Indicá nombre y apellido." }, 400);
  }

  let page;
  try {
    page = await fetchPage(env, parsed.pageId);
  } catch {
    return jsonRes({ error: "Lead no encontrado" }, 404);
  }
  const lead = leadSnapshot(page);
  // Token sigue trayendo Socio|Closer para saber qué buzón pasó; Historial guarda el nombre
  const role =
    body.role === "Socio" || body.role === "Closer" ? body.role : parsed.role;

  if (action === "tomar") {
    const result = await claimLead(env, page, actor);
    if (!result.ok) {
      return jsonRes({
        ok: false,
        claimed: false,
        message:
          result.reason === "taken"
            ? `Este lead ya lo tomó ${result.assignedTo}.`
            : "Este lead ya no está disponible.",
        assignedTo: result.assignedTo || null,
      });
    }
    return jsonRes({
      ok: true,
      claimed: true,
      assignedTo: actor,
      message: `Quedó a cargo de ${actor}.`,
    });
  }

  const result = await declineLead(env, page, role, actor);
  return jsonRes({
    ok: true,
    declined: true,
    orphan: result.orphan,
    actor,
    historial: result.historial || [],
    message: result.orphan
      ? "Marcado. El lead quedó sin dueño."
      : `Registramos que ${actor} no toma este lead.`,
  });
}

export async function afterLeadCreated(env, page, extra = {}) {
  if (!page?.id) return { skipped: true };

  try {
    await patchPage(env, page.id, {
      ClaimStatus: { select: { name: "Abierta" } },
      "WA Notificado": { checkbox: false },
    });
  } catch (err) {
    console.warn("[mail] claim props patch failed", err.message || err);
  }

  let working = page;
  try {
    const ensured = await ensureLeadCodigo(env, await fetchPage(env, page.id));
    working = ensured.page;
  } catch (err) {
    console.warn("[mail] ensure codigo failed", err.message || err);
    try {
      working = await fetchPage(env, page.id);
    } catch {
      working = page;
    }
  }

  if (!mailConfigured(env) || recipients(env).length === 0) {
    return { skipped: true, reason: "mail_not_configured" };
  }

  const lead = leadSnapshot(working, extra);
  const results = await sendLeadAlertToRecipients(env, lead);

  try {
    await patchPage(env, page.id, { "WA Notificado": { checkbox: true } });
  } catch {
    /* ignore */
  }

  return { ok: true, results, codigo: lead.codigo || null };
}

/** Booking actualiza Notion; la ficha muestra reunión. Sin segundo mail. */
export async function afterBookingUpdated(env, page, extra = {}) {
  if (!page?.id) return { skipped: true };
  return { ok: true, skipped: true, reason: "no_mail_on_booking_by_design" };
}

/** POST /lead-progress { t, stage, role? } — barra de progreso ↔ Notion */
export async function handleLeadProgressRequest(request, env) {
  let body;
  try {
    body = await request.json();
  } catch {
    return jsonRes({ error: "JSON inválido" }, 400);
  }
  const token = String(body.t || "");
  const stage = String(body.stage || "");
  const parsed = await verifyClaimToken(env, token);
  if (!parsed || parsed.action !== "view") {
    return jsonRes({ error: "Token inválido" }, 403);
  }
  if (!PIPELINE_STEPS.includes(stage)) {
    return jsonRes({ error: "Etapa inválida", allowed: PIPELINE_STEPS }, 400);
  }

  let page;
  try {
    page = await fetchPage(env, parsed.pageId);
  } catch {
    return jsonRes({ error: "Lead no encontrado" }, 404);
  }

  const claimStatus = propText(page, "ClaimStatus") || "Abierta";
  if (claimStatus !== "Tomada") {
    return jsonRes({ error: "Primero hay que tomar el lead." }, 409);
  }

  const actor =
    normalizeActorName(body.actor || body.name) ||
    propText(page, "AssignedTo") ||
    (body.role === "Socio" || body.role === "Closer" ? body.role : "") ||
    parsed.role;

  try {
    const updated = await appendHistorial(env, page, actor, stage);
    return jsonRes({
      ok: true,
      pipeline: updated.pipeline || stage,
      historial: updated.historial,
      message: `Avance: ${stage}`,
    });
  } catch (err) {
    return jsonRes({ error: err.message || "No se pudo actualizar Notion" }, 502);
  }
}

export {
  mailConfigured,
  recipients,
  leadSnapshot,
  leadPageBase,
  propText,
  parseHistorial,
  formatHistorialLine,
  resendSend,
  escapeHtml,
  fetchPage,
  patchPage,
  notionHeaders,
};
