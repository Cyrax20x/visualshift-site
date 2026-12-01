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
  w.VS_API_BASE = "https://api.visualshift.site";
})(window);
