/**
 * Consultas Notion para perfil closer / admin (port de local-server.mjs).
 * Todas reciben `env` (Workers) en vez de globals.
 */
import { leadSnapshot, makeClaimToken, leadPageBase, notionHeaders } from "./mail.js";

export async function queryAllLeads(env, filter) {
  if (!env.NOTION_TOKEN || !env.NOTION_DATABASE_ID) return [];
  const results = [];
  let cursor;
  do {
    const body = { page_size: 100 };
    if (cursor) body.start_cursor = cursor;
    if (filter) body.filter = filter;
    const res = await fetch(
      `https://api.notion.com/v1/databases/${env.NOTION_DATABASE_ID}/query`,
      {
        method: "POST",
        headers: notionHeaders(env),
        body: JSON.stringify(body),
      }
    );
    const data = await res.json();
    if (!res.ok) break;
    results.push(...(data.results || []));
    cursor = data.has_more ? data.next_cursor : undefined;
  } while (cursor);
  return results;
}

export function pipelineBucket(pipeline) {
  const p = String(pipeline || "").trim();
  if (p === "Cerrado") return "cerrado";
  if (p === "Perdido") return "perdido";
  if (p) return "active";
  return "other";
}

export function isAvailableLead(lead) {
  const status = String(lead.claimStatus || "");
  const hasIdentity = Boolean(String(lead.name || "").trim() || String(lead.email || "").trim());
  // Ignorar filas basura/vacías de Notion (sin nombre ni email)
  if (!hasIdentity) return false;
  if (status === "Sin dueño") return true;
  if (status === "Abierta" && !lead.assignedTo) return true;
  return false;
}

export async function leadsForAssignee(env, name, filterKey) {
  const pages = await queryAllLeads(env, {
    property: "AssignedTo",
    select: { equals: name },
  });
  let leads = pages.map((p) => leadSnapshot(p));
  if (filterKey === "cerrado") leads = leads.filter((l) => l.pipeline === "Cerrado");
  else if (filterKey === "perdido") leads = leads.filter((l) => l.pipeline === "Perdido");
  else if (filterKey === "active") {
    leads = leads.filter((l) => l.pipeline && l.pipeline !== "Cerrado" && l.pipeline !== "Perdido");
  }
  return leads;
}

export async function availableLeads(env) {
  // Filtrar en memoria (más fiable que OR de Notion)
  const pages = await queryAllLeads(env);
  return pages.map((p) => leadSnapshot(p)).filter(isAvailableLead);
}

export async function profileStats(env, name) {
  const mine = await leadsForAssignee(env, name, "all");
  const available = await availableLeads(env);
  return {
    active: mine.filter((l) => l.pipeline && l.pipeline !== "Cerrado" && l.pipeline !== "Perdido").length,
    cerrado: mine.filter((l) => l.pipeline === "Cerrado").length,
    perdido: mine.filter((l) => l.pipeline === "Perdido").length,
    available: available.length,
  };
}

export async function withOpenUrls(env, leads) {
  const base = leadPageBase(env);
  const out = [];
  for (const lead of leads) {
    let openUrl = null;
    if (lead.pageId) {
      try {
        const t = await makeClaimToken(env, lead.pageId, "Closer", "view");
        // Hash (#t=) para no depender de que el hosting estático preserve el query
        openUrl = `${base}#t=${encodeURIComponent(t)}`;
      } catch {
        openUrl = null;
      }
    }
    out.push({ ...lead, openUrl });
  }
  return out;
}

/**
 * @param {object} env
 * @param {Array} roster resultado de auth-cf.listClosersForAdmin(env)
 */
export async function adminOverview(env, roster) {
  const pages = await queryAllLeads(env);
  const snaps = pages.map((p) => leadSnapshot(p));
  const byName = {};
  for (const c of roster) {
    byName[c.name] = {
      name: c.name,
      username: c.username || "",
      accountActive: c.active,
      locked: c.locked,
      failedAttempts: c.failedAttempts,
      lockedAt: c.lockedAt,
      active: 0,
      cerrado: 0,
      perdido: 0,
      total: 0,
    };
  }
  let unassigned = 0;
  let orphan = 0;
  for (const l of snaps) {
    if (l.claimStatus === "Sin dueño") orphan += 1;
    if (l.claimStatus === "Abierta" && !l.assignedTo) unassigned += 1;
    const key = l.assignedTo;
    if (!key) continue;
    if (!byName[key]) {
      byName[key] = {
        name: key,
        username: "",
        accountActive: false,
        locked: false,
        failedAttempts: 0,
        lockedAt: null,
        active: 0,
        cerrado: 0,
        perdido: 0,
        total: 0,
      };
    }
    byName[key].total += 1;
    const b = pipelineBucket(l.pipeline);
    if (b === "cerrado") byName[key].cerrado += 1;
    else if (b === "perdido") byName[key].perdido += 1;
    else if (b === "active") byName[key].active += 1;
  }
  return {
    closers: Object.values(byName).sort((a, b) => {
      if (a.locked !== b.locked) return a.locked ? -1 : 1;
      return String(a.username || a.name).localeCompare(String(b.username || b.name));
    }),
    unassigned,
    orphan,
    lockedCount: roster.filter((c) => c.locked).length,
  };
}
