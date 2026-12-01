/**
 * Auth invite-only para Cloudflare Workers (port de _preview/.../auth.mjs).
 *
 * Estado en KV (binding `SESSIONS`):
 *   closers          → JSON [] de closers (bootstrap desde env.CLOSERS_JSON si falta)
 *   sess:{token}     → sesión closer (TTL 90d; metadata {ip, closerId, exp} para 1-por-IP)
 *   admin:{token}    → sesión admin (TTL 90d)
 *   admin-login      → { failedAttempts, locked, lockedAt }
 *
 * Usa Web Fetch API (Request/Response). Las funciones devuelven
 *   { status, body, headers? }
 * y worker.js agrega CORS + serializa.
 *
 * Cookies: HttpOnly; Secure; SameSite=None; Path=/ (siempre, en CF es HTTPS).
 */

const SESSION_DAYS = 90;
const SESSION_MS = SESSION_DAYS * 24 * 60 * 60 * 1000;
const SESSION_TTL_SEC = SESSION_DAYS * 24 * 60 * 60;
const MAX_LOGIN_ATTEMPTS = 5;
const COOKIE_CLOSER = "vs_session";
const COOKIE_ADMIN = "vs_admin";

const KEY_CLOSERS = "closers";
const KEY_ADMIN_LOGIN = "admin-login";
const PFX_SESS = "sess:";
const PFX_ADMIN = "admin:";

const ERR_DENIED = "Usuario no permitido";
const ERR_LOCKED = "Usuario bloqueado";

/* ───────────── helpers ───────────── */

function kv(env) {
  if (!env.SESSIONS) throw new Error("KV binding SESSIONS missing");
  return env.SESSIONS;
}

async function kvGetJson(env, key, fallback) {
  try {
    const raw = await kv(env).get(key);
    if (raw == null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function normName(s) {
  return String(s || "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function normUsername(s) {
  return String(s || "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
}

/** PIN: 6 u 8 caracteres, solo A-Z y 0-9, mayúsculas */
function normalizePin(pin) {
  return String(pin || "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
}

function isValidPin(pin) {
  const p = normalizePin(pin);
  return p.length === 6 || p.length === 8;
}

function randomUsername(len = 8) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(len));
  let out = "";
  for (let i = 0; i < len; i++) out += alphabet[bytes[i] % alphabet.length];
  return out;
}

function newToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(24));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function timingSafeEqual(a, b) {
  const x = String(a);
  const y = String(b);
  let diff = x.length ^ y.length;
  const n = Math.max(x.length, y.length);
  for (let i = 0; i < n; i++) {
    diff |= (x.charCodeAt(i) || 0) ^ (y.charCodeAt(i) || 0);
  }
  return diff === 0;
}

/** El nombre real no sale al cliente: solo id + username. */
export function publicCloser(closer) {
  if (!closer) return null;
  return { id: closer.id, username: closer.username || "" };
}

export function splitName(full) {
  const parts = String(full || "")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ");
  if (parts.length <= 1) return { nombre: parts[0] || "", apellido: "" };
  return { nombre: parts[0], apellido: parts.slice(1).join(" ") };
}

export function clientIp(request) {
  const cf = request.headers.get("CF-Connecting-IP");
  if (cf) return cf.trim();
  const xf = String(request.headers.get("X-Forwarded-For") || "")
    .split(",")[0]
    .trim();
  return xf || "unknown";
}

export function parseCookies(request) {
  const raw = String(request.headers.get("Cookie") || "");
  const out = {};
  for (const part of raw.split(";")) {
    const i = part.indexOf("=");
    if (i < 0) continue;
    const k = part.slice(0, i).trim();
    const v = part.slice(i + 1).trim();
    if (!k) continue;
    try {
      out[k] = decodeURIComponent(v);
    } catch {
      out[k] = v;
    }
  }
  return out;
}

export function cookieHeader(name, value, { maxAgeSec, clear } = {}) {
  const parts = [
    `${name}=${clear ? "" : encodeURIComponent(value)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=None",
    "Secure",
  ];
  if (clear) parts.push("Max-Age=0");
  else if (maxAgeSec != null) parts.push(`Max-Age=${maxAgeSec}`);
  return parts.join("; ");
}

/* ───────────── closers (KV: `closers`) ───────────── */

export async function loadClosers(env) {
  const raw = await kv(env).get(KEY_CLOSERS);
  if (raw != null) {
    try {
      const list = JSON.parse(raw);
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  }
  // Bootstrap desde secret CLOSERS_JSON
  let seed = [];
  try {
    const src = env.CLOSERS_JSON;
    const parsed = typeof src === "string" ? JSON.parse(src) : src;
    if (Array.isArray(parsed)) seed = parsed;
  } catch {
    seed = [];
  }
  if (seed.length) await saveClosers(env, seed);
  return seed;
}

export async function saveClosers(env, list) {
  await kv(env).put(KEY_CLOSERS, JSON.stringify(list));
}

async function saveCloserRow(env, closer) {
  const list = await loadClosers(env);
  const i = list.findIndex((x) => x.id === closer.id);
  if (i >= 0) list[i] = closer;
  else list.push(closer);
  await saveClosers(env, list);
  return closer;
}

export async function listActiveCloserNames(env) {
  return (await loadClosers(env))
    .filter((c) => c && c.active !== false && !c.locked && c.name)
    .map((c) => ({ id: c.id, name: c.name, username: c.username || "" }));
}

/** Admin: todos los closers (activos, inactivos y bloqueados) */
export async function listClosersForAdmin(env) {
  return (await loadClosers(env))
    .filter((c) => c && c.name)
    .map((c) => ({
      id: c.id,
      name: c.name,
      username: c.username || "",
      active: c.active !== false && !c.locked,
      locked: Boolean(c.locked),
      failedAttempts: Number(c.failedAttempts || 0),
      lockedAt: c.lockedAt || null,
    }));
}

export async function findCloserByName(env, name) {
  const key = normName(name);
  return (await loadClosers(env)).find((c) => normName(c.name) === key) || null;
}

export async function findCloserByUsername(env, username) {
  const key = normUsername(username);
  if (!key) return null;
  return (await loadClosers(env)).find((c) => normUsername(c.username) === key) || null;
}

/** Alta / edición programática (username random si no viene). */
export async function upsertCloser(env, { name, pin, username, active = true, id }) {
  const list = await loadClosers(env);
  const full = String(name || "").replace(/\s+/g, " ").trim();
  const pinNorm = normalizePin(pin);
  if (!full || !pinNorm) throw new Error("name and pin required");
  if (!isValidPin(pinNorm)) throw new Error("PIN must be 6 or 8 chars A-Z0-9");
  let user = normUsername(username);
  if (!user) user = randomUsername(8);
  while (list.some((c) => normUsername(c.username) === user && (!id || c.id !== id))) {
    user = randomUsername(8);
  }
  const existing = list.find(
    (c) =>
      (id && c.id === id) ||
      normName(c.name) === normName(full) ||
      (username && normUsername(c.username) === normUsername(username))
  );
  if (existing) {
    existing.name = full;
    existing.pin = pinNorm;
    existing.username = user;
    existing.active = Boolean(active);
    await saveClosers(env, list);
    return existing;
  }
  const row = {
    id: id || `closer-${normName(full).replace(/\s+/g, "-")}`,
    username: user,
    name: full,
    pin: pinNorm,
    active: Boolean(active),
  };
  list.push(row);
  await saveClosers(env, list);
  return row;
}

/* ───────────── sesiones closer (KV: `sess:{token}`) ───────────── */

async function listKeys(env, prefix) {
  const out = [];
  let cursor;
  do {
    const res = await kv(env).list({ prefix, cursor });
    out.push(...(res.keys || []));
    cursor = res.list_complete ? undefined : res.cursor;
  } while (cursor);
  return out;
}

async function clearCloserSessions(env, closerId) {
  const keys = await listKeys(env, PFX_SESS);
  for (const k of keys) {
    if (k.metadata?.closerId === closerId) await kv(env).delete(k.name);
  }
}

async function clearSessionsForIp(env, ip) {
  const keys = await listKeys(env, PFX_SESS);
  for (const k of keys) {
    if (k.metadata?.ip === ip) await kv(env).delete(k.name);
  }
}

async function registerCloserFailure(env, closer) {
  const fails = Number(closer.failedAttempts || 0) + 1;
  closer.failedAttempts = fails;
  if (fails >= MAX_LOGIN_ATTEMPTS) {
    closer.locked = true;
    closer.active = false;
    closer.lockedAt = new Date().toISOString();
    await saveCloserRow(env, closer);
    await clearCloserSessions(env, closer.id);
    return { locked: true, fails };
  }
  await saveCloserRow(env, closer);
  return { locked: false, fails };
}

async function clearCloserFailures(env, closer) {
  if (!closer.failedAttempts && !closer.locked) return closer;
  closer.failedAttempts = 0;
  closer.locked = false;
  delete closer.lockedAt;
  return saveCloserRow(env, closer);
}

export async function setCloserActive(env, nameOrUsername, active) {
  const c =
    (await findCloserByUsername(env, nameOrUsername)) ||
    (await findCloserByName(env, nameOrUsername));
  if (!c) return null;
  c.active = Boolean(active);
  if (active) {
    c.locked = false;
    c.failedAttempts = 0;
    delete c.lockedAt;
  } else {
    await clearCloserSessions(env, c.id);
  }
  return saveCloserRow(env, c);
}

/** Desbloqueo manual (admin): limpia intentos y lock */
export async function unlockCloser(env, nameOrUsername) {
  return setCloserActive(env, nameOrUsername, true);
}

export async function loginCloser(request, env, { username, name, pin }) {
  const pinNorm = normalizePin(pin);
  // Solo username (el nombre real nunca es credencial)
  const closer = await findCloserByUsername(env, username || name);

  if (!closer) {
    return { status: 401, body: { ok: false, error: ERR_DENIED } };
  }
  if (closer.locked || closer.active === false) {
    return { status: 403, body: { ok: false, error: ERR_LOCKED, locked: true } };
  }
  if (!isValidPin(pinNorm) || !timingSafeEqual(normalizePin(closer.pin), pinNorm)) {
    const result = await registerCloserFailure(env, closer);
    if (result.locked) {
      return { status: 403, body: { ok: false, error: ERR_LOCKED, locked: true } };
    }
    return {
      status: 401,
      body: {
        ok: false,
        error: ERR_DENIED,
        attemptsLeft: Math.max(0, MAX_LOGIN_ATTEMPTS - result.fails),
      },
    };
  }

  await clearCloserFailures(env, closer);

  const ip = clientIp(request);
  // 1 sesión por IP
  await clearSessionsForIp(env, ip);

  const token = newToken();
  const exp = Date.now() + SESSION_MS;
  const { nombre, apellido } = splitName(closer.name);
  const sess = {
    closerId: closer.id,
    username: closer.username,
    name: closer.name,
    nombre,
    apellido,
    ip,
    exp,
  };
  await kv(env).put(PFX_SESS + token, JSON.stringify(sess), {
    expirationTtl: SESSION_TTL_SEC,
    metadata: { ip, closerId: closer.id, exp },
  });

  return {
    status: 200,
    headers: {
      "Set-Cookie": cookieHeader(COOKIE_CLOSER, token, { maxAgeSec: SESSION_TTL_SEC }),
    },
    body: { ok: true, closer: publicCloser(closer) },
  };
}

export async function logoutCloser(request, env) {
  const token = parseCookies(request)[COOKIE_CLOSER];
  if (token) await kv(env).delete(PFX_SESS + token);
  return {
    status: 200,
    headers: { "Set-Cookie": cookieHeader(COOKIE_CLOSER, "", { clear: true }) },
    body: { ok: true },
  };
}

export async function getCloserSession(request, env) {
  const token = parseCookies(request)[COOKIE_CLOSER];
  if (!token) return null;
  const sess = await kvGetJson(env, PFX_SESS + token, null);
  if (!sess) return null;
  if (!sess.exp || sess.exp < Date.now()) {
    await kv(env).delete(PFX_SESS + token);
    return null;
  }
  // Si el closer fue deshabilitado o bloqueado, tumbar sesión
  const closer = (await loadClosers(env)).find((c) => c.id === sess.closerId);
  if (!closer || closer.active === false || closer.locked) {
    await kv(env).delete(PFX_SESS + token);
    return null;
  }
  return { token, ...sess, closer };
}

export async function requireCloserSession(request, env) {
  const sess = await getCloserSession(request, env);
  if (!sess) {
    return { ok: false, status: 401, body: { ok: false, error: "Sesión requerida" } };
  }
  return { ok: true, sess };
}

/* ───────────── admin ───────────── */

async function loadAdminLogin(env) {
  const data = await kvGetJson(env, KEY_ADMIN_LOGIN, {});
  return data && typeof data === "object" ? data : {};
}

async function saveAdminLogin(env, data) {
  await kv(env).put(KEY_ADMIN_LOGIN, JSON.stringify(data));
}

async function registerAdminFailure(env) {
  const data = await loadAdminLogin(env);
  const fails = Number(data.failedAttempts || 0) + 1;
  data.failedAttempts = fails;
  if (fails >= MAX_LOGIN_ATTEMPTS) {
    data.locked = true;
    data.lockedAt = new Date().toISOString();
  }
  await saveAdminLogin(env, data);
  return { locked: Boolean(data.locked), fails };
}

async function clearAdminFailures(env, state) {
  if (state && !state.failedAttempts && !state.locked) return;
  await saveAdminLogin(env, { failedAttempts: 0, locked: false });
}

export async function unlockAdmin(env) {
  await saveAdminLogin(env, { failedAttempts: 0, locked: false });
  return { ok: true };
}

export async function loginAdmin(request, env, { pin }) {
  const expected = String(env.ADMIN_PIN || "");
  const state = await loadAdminLogin(env);
  if (state.locked) {
    return { status: 403, body: { ok: false, error: ERR_LOCKED, locked: true } };
  }
  if (!expected || !timingSafeEqual(String(pin || ""), expected)) {
    const result = await registerAdminFailure(env);
    if (result.locked) {
      return { status: 403, body: { ok: false, error: ERR_LOCKED, locked: true } };
    }
    return {
      status: 401,
      body: {
        ok: false,
        error: ERR_DENIED,
        attemptsLeft: Math.max(0, MAX_LOGIN_ATTEMPTS - result.fails),
      },
    };
  }
  await clearAdminFailures(env, state);
  const token = newToken();
  const exp = Date.now() + SESSION_MS;
  await kv(env).put(PFX_ADMIN + token, JSON.stringify({ exp, ip: clientIp(request) }), {
    expirationTtl: SESSION_TTL_SEC,
  });
  return {
    status: 200,
    headers: {
      "Set-Cookie": cookieHeader(COOKIE_ADMIN, token, { maxAgeSec: SESSION_TTL_SEC }),
    },
    body: { ok: true },
  };
}

export async function logoutAdmin(request, env) {
  const token = parseCookies(request)[COOKIE_ADMIN];
  if (token) await kv(env).delete(PFX_ADMIN + token);
  return {
    status: 200,
    headers: { "Set-Cookie": cookieHeader(COOKIE_ADMIN, "", { clear: true }) },
    body: { ok: true },
  };
}

export async function getAdminSession(request, env) {
  const token = parseCookies(request)[COOKIE_ADMIN];
  if (!token) return null;
  const sess = await kvGetJson(env, PFX_ADMIN + token, null);
  if (!sess) return null;
  if (!sess.exp || sess.exp < Date.now()) {
    await kv(env).delete(PFX_ADMIN + token);
    return null;
  }
  return { token, ...sess };
}

export async function requireAdminSession(request, env) {
  const sess = await getAdminSession(request, env);
  if (!sess) {
    return { ok: false, status: 401, body: { ok: false, error: "Admin requerido" } };
  }
  return { ok: true, sess };
}

export {
  COOKIE_CLOSER,
  COOKIE_ADMIN,
  MAX_LOGIN_ATTEMPTS,
  normName,
  normUsername,
  normalizePin,
  isValidPin,
};
