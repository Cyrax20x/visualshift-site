# Worker producción: Visual Shift leads (Notion + mail + auth closers)

Cloudflare Worker (ESM). Port de `_preview/workers/notion-lead/` (`local-server.mjs` + `auth.mjs`) a Workers + KV.

| Archivo | Rol |
|---------|-----|
| `worker.js` | Router, CORS, crear lead / booking / reserve-codigo, Cal.com rename, `scheduled()` |
| `auth-cf.js` | Auth closer/admin sobre KV (`SESSIONS`), cookies `HttpOnly; Secure; SameSite=None` |
| `leads-query.js` | `profileStats`, `availableLeads`, `leadsForAssignee`, `adminOverview`, `withOpenUrls` |
| `mail.js` | Mail Resend, claim tokens, `/claim` `/lead` `/lead-action` `/lead-progress` |
| `reminder.js` | Cron: recordatorio de leads `Abierta` sin tomar |

`whatsapp.js` no se copia (WhatsApp descartado; no lo importa nada).

## Rutas

| Método | Ruta | Auth |
|--------|------|------|
| POST | `/` (lead · `action:"booking"` · `action:"reserve-codigo"`) | — |
| GET | `/claim?t=`, `/lead?t=`, `/health` | token / — |
| POST | `/auth/login` (usuario `ADMIN` + `ADMIN_PIN` → admin), `/auth/logout` | — |
| GET | `/auth/me`, `/profile/leads?filter=active\|cerrado\|perdido\|all\|available` | closer |
| POST | `/lead-action`, `/lead-progress` (actor = nombre de la sesión) | closer |
| POST | `/admin/login`, `/admin/logout` | — |
| GET | `/admin/me`, `/admin/overview`, `/admin/closer?name=&filter=` | admin |
| POST | `/admin/unlock` `{username}` | admin |

CORS: solo `https://visualshift.site`, `http://127.0.0.1:5173`, `http://localhost:5173` (Origin reflejado + `Allow-Credentials: true`, nunca `*`).
El front debe usar `fetch(..., { credentials: "include" })`.

## KV

Binding `SESSIONS`:

| Key | Contenido |
|-----|-----------|
| `closers` | JSON array de closers (se siembra desde `CLOSERS_JSON` si no existe) |
| `sess:{token}` | sesión closer (90 días, 1 por IP) |
| `admin:{token}` | sesión admin |
| `admin-login` | intentos/lock del admin (5 intentos) |

## Secrets

```
NOTION_TOKEN            NOTION_DATABASE_ID
RESEND_API_KEY          MAIL_FROM             MAIL_SOCIO_EMAIL     (MAIL_CLOSER_EMAIL opcional)
CLAIM_SECRET            (random largo)
PUBLIC_BASE_URL         https://api.visualshift.site  (o la URL workers.dev)
LEAD_PAGE_URL           https://visualshift.site/lead.html
ADMIN_PIN
CLOSERS_JSON            (ver abajo)
CAL_API_KEY             (opcional: renombrar evento Google Calendar)
REMINDER_HOURS          (opcional, default 6; puede ir como var)
```

### CLOSERS_JSON (seed)

Fuente local (NO commitear, NO copiar al repo del worker): `_preview/workers/notion-lead/data/closers.json`.
Formato: `[{ "id", "username", "name", "pin", "active" }]` (PIN 6 u 8 chars A-Z0-9).

PowerShell, desde `workers/notion-lead/`:

```powershell
Get-Content "..\..\_preview\workers\notion-lead\data\closers.json" -Raw | npx wrangler secret put CLOSERS_JSON
```

Se lee solo al primer uso: si el KV `closers` ya existe, el secret se ignora. Para re-sembrar
(pierde locks/intentos) o añadir closers:

```bash
npx wrangler kv key delete closers --binding SESSIONS --remote
# o subir el JSON directo:
npx wrangler kv key put closers --binding SESSIONS --remote --path <archivo.json>
```

## Deploy

```bash
cd "PÁGINA DE VISUAL SHIFT/pagina_nueva/workers/notion-lead"
npx wrangler login
npx wrangler kv namespace create SESSIONS      # copiar el id → wrangler.toml (REPLACE_AFTER_CREATE)

npx wrangler secret put NOTION_TOKEN
npx wrangler secret put NOTION_DATABASE_ID
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put MAIL_FROM
npx wrangler secret put MAIL_SOCIO_EMAIL
npx wrangler secret put CLAIM_SECRET
npx wrangler secret put PUBLIC_BASE_URL
npx wrangler secret put LEAD_PAGE_URL
npx wrangler secret put ADMIN_PIN
npx wrangler secret put CAL_API_KEY            # opcional
# npx wrangler secret put MAIL_CLOSER_EMAIL    # opcional
# CLOSERS_JSON: ver sección anterior

npx wrangler deploy
```

Cuando el dominio esté listo, descomentar `routes` en `wrangler.toml`
(`api.visualshift.site/*`, zona `visualshift.site`) y `wrangler deploy` de nuevo.

Verificar: `GET <url>/health` → `{ ok, notion, mail, auth: true, adminPin: true }`.

## Cron (recordatorio)

`crons = ["0 * * * *"]`. Cada hora busca leads `ClaimStatus=Abierta`, creados hace más de
`REMINDER_HOURS` (6), sin línea `Recordatorio enviado` en Historial y sin `AssignedTo`.
Envía mail (Resend) a `MAIL_SOCIO_EMAIL` con link de ficha y añade `… · Sistema · Recordatorio enviado`
al Historial (máx. 20 por corrida). Probar local: `npx wrangler dev --test-scheduled` y
`curl "http://127.0.0.1:8787/__scheduled"`.

## Dev local

Copiar `.dev.vars.example` → `.dev.vars` y `npx wrangler dev`. KV local es simulado por wrangler.
