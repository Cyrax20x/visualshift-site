(function () {
  const API_BASE = window.VS_API_BASE || "http://127.0.0.1:8787";

  const PAGE_SIZE = 12;

  const shell = document.getElementById("profile-shell");
  const statusEl = document.getElementById("profile-status");
  const card = document.getElementById("profile-card");
  const titleEl = document.getElementById("profile-title");
  const whoEl = document.getElementById("profile-who");
  const listEl = document.getElementById("profile-list");
  const gridEl = document.getElementById("profile-grid");
  const pagerEl = document.getElementById("profile-pager");
  const pagerPrev = document.getElementById("pager-prev");
  const pagerNext = document.getElementById("pager-next");
  const pagerInfo = document.getElementById("pager-info");
  const emptyEl = document.getElementById("profile-empty");
  const logoutBtn = document.getElementById("btn-logout");
  const filters = document.querySelectorAll(".auth-filter");
  const statActive = document.getElementById("stat-active");
  const statCerrado = document.getElementById("stat-cerrado");
  const statPerdido = document.getElementById("stat-perdido");

  let currentFilter = "active";
  let me = null;
  let leadsCache = [];
  let pageIndex = 0;
  let ageTimer = null;

  function emptyCopy(filter) {
    if (filter === "available") return "No hay leads disponibles para tomar.";
    if (filter === "active") return "No hay leads activos.";
    if (filter === "cerrado") return "No hay leads cerrados.";
    if (filter === "perdido") return "No hay leads perdidos.";
    return "No hay leads en este filtro.";
  }

  function tileEyebrow(lead, filter) {
    if (filter === "available") return "Hay un nuevo lead";
    if (filter === "cerrado") return "Cerrado";
    if (filter === "perdido") return "Perdido";
    if (lead.pipeline) return String(lead.pipeline);
    if (lead.claimStatus) return String(lead.claimStatus);
    return "Lead";
  }

  function setState(state, msg) {
    if (shell) shell.dataset.state = state;
    if (statusEl && msg) statusEl.textContent = msg;
  }

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function loginRedirect() {
    const next = encodeURIComponent(location.href);
    location.replace(`./login.html?next=${next}`);
  }

  async function ensureMe() {
    const res = await fetch(`${API_BASE}/auth/me`, {
      credentials: "include",
      headers: { Accept: "application/json" },
    });
    if (!res.ok) {
      loginRedirect();
      return null;
    }
    const data = await res.json();
    return data.closer || null;
  }

  function renderStats(stats) {
    if (!stats) return;
    if (statActive) statActive.textContent = String(stats.active ?? 0);
    if (statCerrado) statCerrado.textContent = String(stats.cerrado ?? 0);
    if (statPerdido) statPerdido.textContent = String(stats.perdido ?? 0);
  }

  function displayCategoria(cat) {
    const c = String(cat || "").trim();
    if (/^plan$/i.test(c)) return "Suscripción";
    if (/cotiz/i.test(c)) return "Cotización";
    return c;
  }

  function displayNeed(need) {
    const n = String(need || "").trim();
    if (!n) return "";
    if (/contenido/i.test(n)) return n;
    if (/^corto$/i.test(n)) return "Contenido corto";
    if (/^largo$/i.test(n)) return "Contenido largo";
    if (/^ambos$/i.test(n)) return "Contenido ambos";
    return `Contenido ${n.toLowerCase()}`;
  }

  function summaryChips(lead, filter) {
    const chips = [];
    const cat = displayCategoria(lead.categoria);
    if (cat) chips.push(cat);
    const need = displayNeed(lead.need);
    if (need) chips.push(need);
    const isSub = /^plan$/i.test(String(lead.categoria || "")) || cat === "Suscripción";
    if (isSub) {
      if (lead.billing) chips.push(lead.billing);
      if (lead.plan) chips.push(lead.plan);
    }
    if (filter !== "available" && lead.codigo) chips.push(lead.codigo);
    if (filter !== "available" && lead.pipeline && filter === "all") {
      chips.push(lead.pipeline);
    }
    return chips;
  }

  function parseIso(raw) {
    if (!raw) return null;
    const d = new Date(raw);
    return Number.isNaN(d.getTime()) ? null : d;
  }

  /** Historial: "2026-11-30 22:00 UTC · Nombre · Cerrado" */
  function parseHistorialWhen(line) {
    const m = String(line || "").match(/^(\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2})/);
    if (!m) return null;
    const iso = m[1].replace(" ", "T") + ":00Z";
    return parseIso(iso);
  }

  function formatDuration(ms) {
    if (ms == null || ms < 0) return "";
    const sec = Math.floor(ms / 1000);
    if (sec < 60) return "un momento";
    const min = Math.floor(sec / 60);
    if (min < 60) return `${min} min`;
    const h = Math.floor(min / 60);
    if (h < 48) return `${h} h`;
    const d = Math.floor(h / 24);
    if (d < 14) return `${d} día${d === 1 ? "" : "s"}`;
    const w = Math.floor(d / 7);
    if (w < 9) return `${w} sem`;
    const mo = Math.floor(d / 30);
    if (mo < 18) return `${mo} mes${mo === 1 ? "" : "es"}`;
    const y = Math.floor(d / 365);
    return `${y} año${y === 1 ? "" : "s"}`;
  }

  function stageResolvedAt(lead) {
    const want =
      lead.pipeline === "Cerrado"
        ? /cerrado/i
        : lead.pipeline === "Perdido"
          ? /perdido/i
          : null;
    if (!want) return null;
    const list = Array.isArray(lead.historial) ? lead.historial : [];
    for (let i = list.length - 1; i >= 0; i--) {
      const line = list[i];
      if (!want.test(line)) continue;
      const when = parseHistorialWhen(line);
      if (when) return when;
    }
    return null;
  }

  function ageLines(lead, filter, now = Date.now()) {
    const created = parseIso(lead.createdAt);
    const lines = [];
    const isLost = filter === "perdido" || lead.pipeline === "Perdido";
    const isClosed = filter === "cerrado" || lead.pipeline === "Cerrado";
    const resolved = isClosed || isLost ? stageResolvedAt(lead) : null;

    // Cerrado/perdido: cuánto tiempo lleva en ese estado (no antigüedad del envío)
    if (resolved && (isClosed || isLost)) {
      const since = formatDuration(now - resolved.getTime());
      if (since) {
        lines.push(isLost ? `Lleva perdido ${since}` : `Lleva cerrado ${since}`);
      }
      return lines;
    }

    if (created) {
      const ago = formatDuration(now - created.getTime());
      if (ago) lines.push(`Enviado hace ${ago}`);
    }
    return lines;
  }

  function ageHtml(lead, filter) {
    const lines = ageLines(lead, filter);
    if (!lines.length) return "";
    return `<div class="auth-lead-tile__age" data-page="${escapeHtml(lead.pageId || "")}" aria-label="Antigüedad del lead">${lines
      .map((l) => `<span>${escapeHtml(l)}</span>`)
      .join("")}</div>`;
  }

  function refreshAgeLabels() {
    if (!gridEl) return;
    const now = Date.now();
    gridEl.querySelectorAll(".auth-lead-tile__age[data-page]").forEach((el) => {
      const id = el.getAttribute("data-page");
      const lead = leadsCache.find((l) => l.pageId === id);
      if (!lead) return;
      const lines = ageLines(lead, currentFilter, now);
      el.innerHTML = lines.map((l) => `<span>${escapeHtml(l)}</span>`).join("");
    });
  }

  function ensureAgeTicker() {
    if (ageTimer) return;
    ageTimer = setInterval(refreshAgeLabels, 60000);
  }

  function showGridMode() {
    if (listEl) {
      listEl.hidden = true;
      listEl.innerHTML = "";
    }
    if (gridEl) gridEl.hidden = false;
    card?.classList.add("is-grid-mode");
  }

  function renderGridPage() {
    showGridMode();
    if (!gridEl) return;
    gridEl.innerHTML = "";
    if (!leadsCache.length) {
      if (pagerEl) pagerEl.hidden = true;
      if (emptyEl) {
        emptyEl.hidden = false;
        emptyEl.textContent = emptyCopy(currentFilter);
      }
      return;
    }
    if (emptyEl) emptyEl.hidden = true;

    const totalPages = Math.max(1, Math.ceil(leadsCache.length / PAGE_SIZE));
    if (pageIndex >= totalPages) pageIndex = totalPages - 1;
    if (pageIndex < 0) pageIndex = 0;
    const start = pageIndex * PAGE_SIZE;
    const slice = leadsCache.slice(start, start + PAGE_SIZE);

    slice.forEach((lead, i) => {
      const chips = summaryChips(lead, currentFilter);
      const tile = document.createElement("article");
      tile.className = "auth-lead-tile";
      tile.style.setProperty("--i", String(i));
      const chipsHtml = chips.length
        ? `<div class="auth-lead-tile__chips">${chips
            .map((c) => `<span class="auth-lead-tile__chip">${escapeHtml(c)}</span>`)
            .join("")}</div>`
        : "";
      const cta = lead.openUrl
        ? `<a class="auth-lead-tile__cta" href="${escapeHtml(lead.openUrl)}">Ver lead</a>`
        : `<span class="auth-lead-tile__cta is-disabled">Sin link</span>`;
      tile.innerHTML = `
        <p class="auth-lead-tile__eyebrow">${escapeHtml(tileEyebrow(lead, currentFilter))}</p>
        <h2 class="auth-lead-tile__name">${escapeHtml(lead.name || "Sin nombre")}</h2>
        ${ageHtml(lead, currentFilter)}
        ${chipsHtml}
        ${cta}
      `;
      gridEl.appendChild(tile);
      requestAnimationFrame(() => tile.classList.add("is-in"));
    });

    refreshAgeLabels();

    gridEl.querySelectorAll(".auth-lead-tile__cta[href]").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        const href = a.getAttribute("href");
        if (!href) return;
        document.body.classList.add("is-page-exit");
        setTimeout(() => {
          location.href = href;
        }, 280);
      });
    });

    if (pagerEl) {
      pagerEl.hidden = totalPages <= 1;
      if (pagerInfo) pagerInfo.textContent = `${pageIndex + 1} / ${totalPages}`;
      if (pagerPrev) pagerPrev.disabled = pageIndex <= 0;
      if (pagerNext) pagerNext.disabled = pageIndex >= totalPages - 1;
    }
  }

  function renderLeads(leads, filter) {
    leadsCache = Array.isArray(leads) ? leads : [];
    pageIndex = 0;
    currentFilter = filter;
    renderGridPage();
  }

  async function loadLeads(filter) {
    currentFilter = filter;
    const q = filter === "all" ? "all" : filter;
    if (card) {
      card.hidden = false;
      card.classList.add("is-visible");
    }
    setState("ready");
    if (emptyEl) emptyEl.hidden = true;
    if (pagerEl) pagerEl.hidden = true;
    showGridMode();
    if (gridEl) gridEl.innerHTML = `<p class="auth-empty auth-empty--loading">Cargando leads…</p>`;
    try {
      const res = await fetch(`${API_BASE}/profile/leads?filter=${encodeURIComponent(q)}`, {
        credentials: "include",
        headers: { Accept: "application/json" },
      });
      if (res.status === 401) {
        loginRedirect();
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        if (gridEl) gridEl.innerHTML = "";
        if (emptyEl) {
          emptyEl.hidden = false;
          emptyEl.textContent = data.error || "No se pudo cargar.";
        }
        return;
      }
      renderStats(data.stats);
      renderLeads(data.leads || [], filter);
      ensureAgeTicker();
    } catch {
      if (gridEl) gridEl.innerHTML = "";
      if (emptyEl) {
        emptyEl.hidden = false;
        emptyEl.textContent = "Error de red con el puente (:8787).";
      }
    }
  }

  filters.forEach((btn) => {
    btn.addEventListener("click", () => {
      filters.forEach((b) => {
        b.classList.toggle("is-active", b === btn);
        b.setAttribute("aria-selected", b === btn ? "true" : "false");
      });
      loadLeads(btn.dataset.filter || "active");
    });
  });

  pagerPrev?.addEventListener("click", () => {
    pageIndex -= 1;
    renderGridPage();
  });
  pagerNext?.addEventListener("click", () => {
    pageIndex += 1;
    renderGridPage();
  });

  logoutBtn?.addEventListener("click", async () => {
    try {
      await fetch(`${API_BASE}/auth/logout`, {
        method: "POST",
        credentials: "include",
        headers: { Accept: "application/json" },
      });
    } catch (_) {}
    document.body.classList.add("is-page-exit");
    setTimeout(() => location.replace("./login.html"), 280);
  });

  function playEnter() {
    const bar = document.getElementById("profile-session-bar");
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.querySelector(".lead-top__brand")?.classList.add("is-in");
        bar?.classList.add("is-in");
        card?.classList.add("is-in", "is-visible");
        document.querySelector(".lead-site-foot")?.classList.add("is-in");
      });
    });
  }

  (async () => {
    try {
      me = await ensureMe();
      if (!me) return;
      if (whoEl) whoEl.textContent = me.username || "Usuario";
      if (titleEl) titleEl.textContent = "Mis leads";
      if (card) {
        card.hidden = false;
        card.classList.add("is-visible");
      }
      setState("ready");
      playEnter();
      await loadLeads(currentFilter);
    } catch {
      setState("error", "No se pudo verificar la sesión.");
    }
  })();
})();
