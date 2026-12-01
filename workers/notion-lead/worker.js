/**
 * Cloudflare Worker — Visual Shift lead system (producción)
 *
 * Público (sin sesión):
 *   POST /                       crear lead | {action:"booking"} | {action:"reserve-codigo"}
 *   GET  /claim?t=…              links del mail (Tomar / No tomar / ver)
 *   GET  /lead?t=…               ficha JSON (token view)
 *   GET  /health
 *
 * Closer (cookie vs_session):
 *   POST /auth/login | /auth/logout   GET /auth/me
 *   GET  /profile/leads?filter=active|cerrado|perdido|all|available
 *   POST /lead-action | /lead-progress   (actor = nombre de la sesión)
 *
 * Admin (cookie vs_admin):
 *   POST /admin/login | /admin/logout | /admin/unlock   GET /admin/me | /admin/overview | /admin/closer
 *
 * Cron (hourly): recordatorio de leads Abierta sin tomar (ver reminder.js).
 */

import {
  afterLeadCreated,
  afterBookingUpdated,
  handleClaimRequest,
  handleLeadDataRequest,
  handleLeadActionRequest,
  handleLeadProgressRequest,
  mailConfigured,
  recipients,
} from "./mail.js";
import * as auth from "./auth-cf.js";
import {
  profileStats,
  availableLeads,
  leadsForAssignee,
  adminOverview,
  withOpenUrls,
} from "./leads-query.js";
import { runLeadReminders } from "./reminder.js";

/* ───────────── CORS ───────────── */

const ALLOWED_ORIGINS = new Set([
  "https://visualshift.site",
  "http://127.0.0.1:5173",
  "http://localhost:5173",
]);

function corsFor(request) {
  const origin = request.headers.get("Origin") || "";
  const headers = {
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Accept",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
  if (ALLOWED_ORIGINS.has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Credentials"] = "true";
  }
  return headers;
}

function json(request, data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...corsFor(request),
      ...extraHeaders,
    },
  });
}

/** Reenvía una Response de mail.js con CORS correcto (Response.redirect es inmutable). */
async function withCors(request, res) {
  const headers = new Headers(res.headers);
  for (const k of [...headers.keys()]) {
    if (k.toLowerCase().startsWith("access-control-")) headers.delete(k);
  }
  for (const [k, v] of Object.entries(corsFor(request))) headers.set(k, v);
  const body = [301, 302, 303, 307, 308, 204].includes(res.status) ? null : await res.text();
  return new Response(body, { status: res.status, headers });
}

function authResult(request, result) {
  return json(request, result.body, result.status, result.headers || {});
}

async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

/* ───────────── mapeos Notion ───────────── */

function mapNeed(v) {
  if (v === "largo") return "Largo";
  if (v === "ambos") return "Ambos";
  if (v === "corto") return "Corto";
  return null;
}

function mapBilling(v) {
  if (v === "anual") return "Anual";
  if (v === "mensual") return "Mensual";
  return null;
}

function mapPlan(v) {
  if (!v) return null;
  const key = String(v).toLowerCase();
  if (key === "standard") return "Standard";
  if (key === "gold") return "Gold";
  if (key === "premium") return "Premium";
  return null;
}

function notionHeaders(env) {
  return {
    Authorization: `Bearer ${env.NOTION_TOKEN}`,
    "Notion-Version": "2022-06-28",
    "Content-Type": "application/json",
  };
}

/* ───────────── leads ───────────── */

async function createLead(request, body, env) {
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim();
  if (!name || !email) return json(request, { error: "name and email required" }, 400);

  const flow = body.flow === "plan" ? "plan" : "cotizacion";
  const properties = {
    Nombre: { title: [{ text: { content: name } }] },
    Email: { email },
    Estado: { select: { name: "Lead nuevo" } },
    Origen: { select: { name: "Web Planes" } },
    Categoría: { select: { name: flow === "plan" ? "Plan" : "Cotización" } },
    ClaimStatus: { select: { name: "Abierta" } },
  };

  const phone = String(body.phone || "").trim();
  if (phone) properties["Teléfono"] = { phone_number: phone };

  const need = mapNeed(body.need || body.format);
  if (need) properties["Qué busco"] = { select: { name: need } };

  if (flow === "plan") {
    const billing = mapBilling(body.billing);
    const plan = mapPlan(body.plan);
    if (billing) properties["Facturación"] = { select: { name: billing } };
    if (plan) properties.Plan = { select: { name: plan } };
  }

  const notes = [
    body.phone_code ? `Dial: ${body.phone_code}` : "",
    body.phone_country ? `ISO: ${body.phone_country}` : "",
  ]
    .filter(Boolean)
    .join(" · ");
  if (notes) properties.Notas = { rich_text: [{ text: { content: notes } }] };

  const notionRes = await fetch("https://api.notion.com/v1/pages", {
    method: "POST",
    headers: notionHeaders(env),
    body: JSON.stringify({
      parent: { database_id: env.NOTION_DATABASE_ID },
      properties,
    }),
  });

  if (!notionRes.ok) {
    return json(request, { error: "Notion failed", detail: await notionRes.text() }, 502);
  }
  const page = await notionRes.json();

  let mail = null;
  try {
    mail = await afterLeadCreated(env, page, {
      name,
      email,
      phone,
      categoria: flow === "plan" ? "Plan" : "Cotización",
      need,
      plan: mapPlan(body.plan),
      billing: mapBilling(body.billing),
      estado: "Lead nuevo",
    });
  } catch (err) {
    mail = { ok: false, error: String(err.message || err) };
  }

  return json(request, { ok: true, id: page.id, mail });
}

function parseCodigoNum(text) {
  const m = String(text || "").match(/REUNI[OÓ]N\s*#\s*(\d+)/i);
  return m ? Number(m[1]) : 0;
}

async function nextReunionCodigo(env) {
  let cursor = undefined;
  let max = 0;
  do {
    const res = await fetch(
      `https://api.notion.com/v1/databases/${env.NOTION_DATABASE_ID}/query`,
      {
        method: "POST",
        headers: notionHeaders(env),
        body: JSON.stringify({
          page_size: 100,
          start_cursor: cursor,
          filter: { property: "Código", rich_text: { is_not_empty: true } },
        }),
      }
    );
    const data = await res.json();
    if (!res.ok) break;
    for (const page of data.results || []) {
      const text =
        page.properties?.["Código"]?.rich_text?.map((t) => t.plain_text).join("") || "";
      max = Math.max(max, parseCodigoNum(text));
    }
    cursor = data.has_more ? data.next_cursor : undefined;
  } while (cursor);
  return `REUNION #${String(max + 1).padStart(4, "0")}`;
}

async function findLeadByEmail(env, email) {
  const queryRes = await fetch(
    `https://api.notion.com/v1/databases/${env.NOTION_DATABASE_ID}/query`,
    {
      method: "POST",
      headers: notionHeaders(env),
      body: JSON.stringify({
        page_size: 1,
        filter: { property: "Email", email: { equals: email } },
        sorts: [{ timestamp: "created_time", direction: "descending" }],
      }),
    }
  );
  const queryData = await queryRes.json();
  if (!queryRes.ok) {
    const err = new Error("Notion query failed");
    err.detail = queryData;
    err.status = 502;
    throw err;
  }
  return queryData.results?.[0] || null;
}

/** Cal.com: renombra el evento de Google Calendar. */
async function renameCalCalendarEvent(env, bookingUid, title) {
  const refsRes = await fetch(
    `https://api.cal.com/v2/bookings/${encodeURIComponent(bookingUid)}/references?type=google_calendar`,
    {
      headers: {
        Authorization: `Bearer ${env.CAL_API_KEY}`,
        "cal-api-version": "2026-02-25",
      },
    }
  );
  const refsData = await refsRes.json();
  if (!refsRes.ok) throw new Error(JSON.stringify(refsData));
  const eventUid = refsData?.data?.[0]?.eventUid;
  if (!eventUid) throw new Error("No google_calendar reference");

  const patchRes = await fetch(
    `https://api.cal.com/v2/calendars/google/events/${encodeURIComponent(eventUid)}`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${env.CAL_API_KEY}`,
        "Content-Type": "application/json",
        "cal-api-version": "2024-08-13",
      },
      body: JSON.stringify({ title }),
    }
  );
  const patchData = await patchRes.json();
  if (!patchRes.ok) throw new Error(JSON.stringify(patchData));
  return patchData?.data?.title || title;
}

async function updateBooking(request, body, env) {
  const email = String(body.email || "").trim().toLowerCase();
  if (!email) return json(request, { error: "email required" }, 400);

  const page = await findLeadByEmail(env, email);
  if (!page) return json(request, { error: "lead not found for email" }, 404);

  const existingCodigo =
    page.properties?.["Código"]?.rich_text?.map((t) => t.plain_text).join("") || "";
  const codigo = existingCodigo.trim() || (await nextReunionCodigo(env));

  const properties = {
    Estado: { select: { name: "Reunión agendada" } },
    Código: { rich_text: [{ text: { content: codigo } }] },
  };
  const start = body.startTime || body.start || body.fecha;
  if (start) {
    properties["Fecha reunión"] = {
      date: {
        start: String(start),
        ...(body.endTime ? { end: String(body.endTime) } : {}),
      },
    };
  }
  const meet = body.videoCallUrl || body.meet || body.linkMeet || "";
  if (meet) properties["Link Meet"] = { url: String(meet) };

  const actor = String(body.actor || body.assignedTo || "").trim();
  if (actor) {
    const when = new Date().toISOString().replace("T", " ").slice(0, 16);
    const line = `${when} UTC · ${actor} · Agendó reunión · ${codigo}`;
    const prevHist =
      page.properties?.Historial?.rich_text?.map((t) => t.plain_text).join("") || "";
    const lastLine = prevHist.split(/\n/).filter(Boolean).pop() || "";
    const alreadyLogged =
      /Agendó reunión/i.test(lastLine) && (!codigo || lastLine.includes(codigo));
    if (!alreadyLogged) {
      const nextHist = prevHist ? `${prevHist}\n${line}` : line;
      properties.Historial = {
        rich_text: [{ text: { content: nextHist.slice(0, 1900) } }],
      };
    }
  }

  const bookingUid = body.uid || body.bookingUid || "";
  const extra = [codigo];
  if (bookingUid) extra.push(`UID: ${bookingUid}`);
  {
    const prev =
      page.properties?.Notas?.rich_text?.map((t) => t.plain_text).join("") || "";
    const cleaned = prev
      .split(/\n/)
      .filter((l) => !/^Título:/i.test(l.trim()))
      .join("\n");
    const next = [cleaned, extra.join(" · ")].filter(Boolean).join("\n");
    properties.Notas = { rich_text: [{ text: { content: next.slice(0, 1900) } }] };
  }

  const patchRes = await fetch(`https://api.notion.com/v1/pages/${page.id}`, {
    method: "PATCH",
    headers: notionHeaders(env),
    body: JSON.stringify({ properties }),
  });
  if (!patchRes.ok) {
    return json(
      request,
      { error: "Notion update failed", detail: await patchRes.text() },
      502
    );
  }
  const updated = await patchRes.json();

  // Título Calendar: "Reunión Visual Shift con {nombre}"
  let calTitle = null;
  let calTitleError = null;
  if (env.CAL_API_KEY && bookingUid) {
    const guestName =
      String(body.attendeeName || body.name || "").trim() ||
      page.properties?.Nombre?.title?.map((t) => t.plain_text).join("") ||
      "";
    const title = guestName ? `Reunión Visual Shift con ${guestName}` : "Reunión Visual Shift";
    try {
      calTitle = await renameCalCalendarEvent(env, bookingUid, title);
    } catch (err) {
      console.warn("[cal] rename failed:", err.message || err);
      calTitleError = String(err.message || err);
    }
  }

  let mail = null;
  try {
    mail = await afterBookingUpdated(env, updated, {
      codigo,
      meet,
      fecha: start ? String(start) : "",
      estado: "Reunión agendada",
    });
  } catch (err) {
    mail = { ok: false, error: String(err.message || err) };
  }

  return json(request, {
    ok: true,
    id: updated.id,
    updated: true,
    codigo,
    calTitle,
    calTitleError,
    mail,
  });
}

async function reserveCodigo(request, body, env) {
  const email = String(body.email || "").trim().toLowerCase();
  if (!email) return json(request, { error: "email required" }, 400);
  const page = await findLeadByEmail(env, email);
  if (!page) return json(request, { error: "lead not found for email" }, 404);
  const existing =
    page.properties?.["Código"]?.rich_text?.map((t) => t.plain_text).join("") || "";
  if (existing.trim()) {
    return json(request, { ok: true, id: page.id, codigo: existing.trim(), reserved: false });
  }
  const codigo = await nextReunionCodigo(env);
  const notionRes = await fetch(`https://api.notion.com/v1/pages/${page.id}`, {
    method: "PATCH",
    headers: notionHeaders(env),
    body: JSON.stringify({
      properties: {
        Código: { rich_text: [{ text: { content: codigo } }] },
      },
    }),
  });
  if (!notionRes.ok) {
    return json(
      request,
      { error: "Notion reserve failed", detail: await notionRes.text() },
      502
    );
  }
  return json(request, { ok: true, id: page.id, codigo, reserved: true });
}

/* ───────────── router ───────────── */

/** Proxy a mail.js con sesión closer: inyecta actor = nombre real de la sesión. */
async function gatedLeadCall(request, env, handler, path) {
  const gate = await auth.requireCloserSession(request, env);
  if (!gate.ok) return json(request, gate.body, gate.status);
  const payload = await readJson(request);
  if (!payload || typeof payload !== "object") {
    return json(request, { error: "Invalid JSON" }, 400);
  }
  payload.actor = gate.sess.name;
  payload.name = gate.sess.name;
  const inner = new Request(new URL(path, request.url).toString(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return withCors(request, await handler(inner, env));
}

async function route(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : url.pathname;
  const method = request.method;
  const is = (m, p) => method === m && path === p;

  /* —— Auth closer —— */
  if (is("POST", "/auth/login")) {
    const body = await readJson(request);
    if (!body) return json(request, { ok: false, error: "Invalid JSON" }, 400);
    const username = String(body.username || body.user || body.name || "")
      .trim()
      .toUpperCase();
    // Un solo login: usuario "ADMIN" + PIN admin → panel admin
    if (username === "ADMIN") {
      const result = await auth.loginAdmin(request, env, { pin: body.pin });
      if (result.body && result.status === 200) result.body.role = "admin";
      return authResult(request, result);
    }
    const result = await auth.loginCloser(request, env, { username, pin: body.pin });
    if (result.body && result.status === 200) result.body.role = "closer";
    return authResult(request, result);
  }

  if (is("POST", "/auth/logout")) {
    return authResult(request, await auth.logoutCloser(request, env));
  }

  if (is("GET", "/auth/me")) {
    const sess = await auth.getCloserSession(request, env);
    if (!sess) return json(request, { ok: false, authenticated: false }, 401);
    return json(request, {
      ok: true,
      authenticated: true,
      closer: {
        id: sess.closerId,
        username: sess.username || sess.closer?.username || "",
      },
    });
  }

  /* —— Perfil closer —— */
  if (is("GET", "/profile/leads")) {
    const gate = await auth.requireCloserSession(request, env);
    if (!gate.ok) return json(request, gate.body, gate.status);
    const filter = url.searchParams.get("filter") || "active";
    try {
      const stats = await profileStats(env, gate.sess.name);
      let leads;
      if (filter === "available" || filter === "disponibles") {
        leads = await withOpenUrls(env, await availableLeads(env));
      } else {
        leads = await withOpenUrls(env, await leadsForAssignee(env, gate.sess.name, filter));
      }
      return json(request, {
        ok: true,
        filter,
        username: gate.sess.username || "",
        leads,
        stats,
      });
    } catch (err) {
      return json(request, { ok: false, error: String(err.message || err) }, 502);
    }
  }

  /* —— Admin —— */
  if (is("POST", "/admin/login")) {
    const body = await readJson(request);
    if (!body) return json(request, { ok: false, error: "Invalid JSON" }, 400);
    return authResult(request, await auth.loginAdmin(request, env, { pin: body.pin }));
  }

  if (is("POST", "/admin/logout")) {
    return authResult(request, await auth.logoutAdmin(request, env));
  }

  if (is("GET", "/admin/me")) {
    const sess = await auth.getAdminSession(request, env);
    return json(
      request,
      { ok: Boolean(sess), authenticated: Boolean(sess) },
      sess ? 200 : 401
    );
  }

  if (is("GET", "/admin/overview")) {
    const gate = await auth.requireAdminSession(request, env);
    if (!gate.ok) return json(request, gate.body, gate.status);
    try {
      const roster = await auth.listClosersForAdmin(env);
      return json(request, { ok: true, ...(await adminOverview(env, roster)) });
    } catch (err) {
      return json(request, { ok: false, error: String(err.message || err) }, 502);
    }
  }

  if (is("POST", "/admin/unlock")) {
    const gate = await auth.requireAdminSession(request, env);
    if (!gate.ok) return json(request, gate.body, gate.status);
    const body = await readJson(request);
    if (!body) return json(request, { ok: false, error: "Invalid JSON" }, 400);
    const who = String(body.username || body.user || body.name || "").trim();
    if (!who) return json(request, { ok: false, error: "username requerido" }, 400);
    try {
      if (who.toUpperCase() === "ADMIN") {
        await auth.unlockAdmin(env);
        return json(request, { ok: true, admin: { locked: false } });
      }
      const unlocked = await auth.unlockCloser(env, who);
      if (!unlocked) return json(request, { ok: false, error: "Usuario no encontrado" }, 404);
      return json(request, {
        ok: true,
        closer: {
          id: unlocked.id,
          username: unlocked.username || "",
          locked: Boolean(unlocked.locked),
          active: unlocked.active !== false && !unlocked.locked,
        },
      });
    } catch (err) {
      return json(request, { ok: false, error: String(err.message || err) }, 400);
    }
  }

  if (is("GET", "/admin/closer")) {
    const gate = await auth.requireAdminSession(request, env);
    if (!gate.ok) return json(request, gate.body, gate.status);
    const name = url.searchParams.get("name") || "";
    const filter = url.searchParams.get("filter") || "all";
    if (!name) return json(request, { ok: false, error: "name requerido" }, 400);
    try {
      const leads = await leadsForAssignee(env, name, filter === "all" ? "" : filter);
      return json(request, { ok: true, name, filter, leads });
    } catch (err) {
      return json(request, { ok: false, error: String(err.message || err) }, 502);
    }
  }

  /* —— Mail / ficha —— */
  if (is("GET", "/claim")) {
    return withCors(request, await handleClaimRequest(request, env));
  }
  if (is("GET", "/lead")) {
    return withCors(request, await handleLeadDataRequest(request, env));
  }
  if (is("POST", "/lead-action")) {
    return gatedLeadCall(request, env, handleLeadActionRequest, "/lead-action");
  }
  if (is("POST", "/lead-progress")) {
    return gatedLeadCall(request, env, handleLeadProgressRequest, "/lead-progress");
  }

  if (is("GET", "/") || is("GET", "/health")) {
    return json(request, {
      ok: true,
      notion: Boolean(env.NOTION_TOKEN && env.NOTION_DATABASE_ID),
      mail: mailConfigured(env),
      mailRecipients: recipients(env).map((r) => r.role),
      auth: Boolean(env.SESSIONS),
      adminPin: Boolean(env.ADMIN_PIN),
      cal: Boolean(env.CAL_API_KEY),
    });
  }

  if (method !== "POST") return json(request, { error: "Method not allowed" }, 405);
  if (path !== "/") return json(request, { error: "Not found" }, 404);

  if (!env.NOTION_TOKEN || !env.NOTION_DATABASE_ID) {
    return json(request, { error: "Worker misconfigured" }, 500);
  }

  const body = await readJson(request);
  if (!body || typeof body !== "object") return json(request, { error: "Invalid JSON" }, 400);

  if (body.action === "booking" || body.event === "booking") {
    return updateBooking(request, body, env);
  }
  if (body.action === "reserve-codigo") {
    return reserveCodigo(request, body, env);
  }
  return createLead(request, body, env);
}

export default {
  async fetch(request, env, ctx) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsFor(request) });
    }
    try {
      return await route(request, env, ctx);
    } catch (err) {
      console.error("[worker] unhandled", err);
      return json(request, { error: String(err.message || err) }, err.status || 500);
    }
  },

  /** Cron horario: recordatorio de leads Abierta sin tomar. */
  async scheduled(event, env, ctx) {
    ctx.waitUntil(
      runLeadReminders(env)
        .then((r) => console.log("[reminder]", JSON.stringify(r)))
        .catch((err) => console.error("[reminder] failed", err))
    );
  },
};
