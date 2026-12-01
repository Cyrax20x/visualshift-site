/** Resuelve el API Notion/mail/auth según entorno. */
(function (w) {
  const loc = w.location || {};
  const host = String(loc.hostname || "");
  const port = String(loc.port || "");
  const protocol = String(loc.protocol || "http:");

  // Local preview
  if (!host || host === "localhost" || host === "127.0.0.1") {
    w.VS_API_BASE = "http://127.0.0.1:8787";
    return;
  }

  // LAN: sitio en :5173 → puente local :8787
  if (port === "5173") {
    w.VS_API_BASE = `${protocol}//${host}:8787`;
    return;
  }

  // Producción — Cloudflare Worker
  // TODO DNS: CNAME api.visualshift.site → visual-shift-notion-lead.xabielt15.workers.dev (proxied)
  w.VS_API_BASE = "https://visual-shift-notion-lead.xabielt15.workers.dev";
})(window);
