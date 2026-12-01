(function () {
  const API_BASE = window.VS_API_BASE || "http://127.0.0.1:8787";

  const panel = document.getElementById("admin-panel");
  const statusEl = document.getElementById("admin-status");
  const statsEl = document.getElementById("admin-stats");
  const closerList = document.getElementById("admin-closer-list");
  const drill = document.getElementById("admin-drill");
  const drillTitle = document.getElementById("drill-title");
  const drillList = document.getElementById("drill-list");
  const drillEmpty = document.getElementById("drill-empty");
  const drillBack = document.getElementById("drill-back");
  const logoutBtn = document.getElementById("btn-admin-logout");
  const sessionBar = document.getElementById("admin-session-bar");

  let drillName = "";
  let drillFilter = "all";

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function loginRedirect() {
    location.replace(`./login.html?next=${encodeURIComponent("./admin.html")}`);
  }

  async function checkMe() {
    try {
      const res = await fetch(`${API_BASE}/admin/me`, {
        credentials: "include",
        headers: { Accept: "application/json" },
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  function renderOverview(data) {
    if (statsEl) {
      const lockedBit =
        data.lockedCount > 0 ? ` · Bloqueados: ${data.lockedCount}` : "";
      statsEl.textContent = `Sin asignar: ${data.unassigned || 0} · Sin dueño: ${
        data.orphan || 0
      }${lockedBit}`;
    }
    if (!closerList) return;
    closerList.innerHTML = "";
    for (const c of data.closers || []) {
      const li = document.createElement("li");
      li.className = "auth-closer-item" + (c.locked ? " is-locked" : "");
      const label = escapeHtml(c.username || c.name);
      const meta = c.locked
        ? `Bloqueado${c.failedAttempts ? ` · ${c.failedAttempts} intentos` : ""}`
        : `Activos ${c.active} · Cerrados ${c.cerrado} · Perdidos ${c.perdido} · Total ${c.total}`;
      const unlockBtn = c.locked
        ? `<button type="button" class="auth-closer-item__unlock" data-unlock="${escapeHtml(
            c.username || c.name
          )}">Desbloquear</button>`
        : "";
      li.innerHTML = `
        <div class="auth-closer-item__row">
          <button type="button" class="auth-closer-item__btn" data-name="${escapeHtml(c.name)}" ${
            c.locked ? "disabled" : ""
          }>
            <strong>${label}${c.locked ? ' <em class="auth-closer-item__badge">Bloqueado</em>' : ""}</strong>
            <span>${escapeHtml(meta)}</span>
          </button>
          ${unlockBtn}
        </div>
      `;
      closerList.appendChild(li);
    }
    closerList.querySelectorAll("[data-name]:not([disabled])").forEach((btn) => {
      btn.addEventListener("click", () => openDrill(btn.getAttribute("data-name")));
    });
    closerList.querySelectorAll("[data-unlock]").forEach((btn) => {
      btn.addEventListener("click", () => unlockCloser(btn.getAttribute("data-unlock"), btn));
    });
  }

  async function unlockCloser(username, btn) {
    if (!username) return;
    if (btn) btn.disabled = true;
    try {
      const res = await fetch(`${API_BASE}/admin/unlock`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ username }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        if (statusEl) {
          statusEl.style.display = "";
          statusEl.textContent = data.error || "No se pudo desbloquear.";
        }
        if (btn) btn.disabled = false;
        return;
      }
      await loadOverview();
    } catch {
      if (statusEl) {
        statusEl.style.display = "";
        statusEl.textContent = "Error de red al desbloquear.";
      }
      if (btn) btn.disabled = false;
    }
  }

  async function loadOverview() {
    if (statusEl) statusEl.textContent = "Cargando…";
    const res = await fetch(`${API_BASE}/admin/overview`, {
      credentials: "include",
      headers: { Accept: "application/json" },
    });
    if (!res.ok) {
      loginRedirect();
      return;
    }
    const data = await res.json();
    if (panel) panel.hidden = false;
    if (sessionBar) {
      sessionBar.hidden = false;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          document.querySelector(".lead-top__brand")?.classList.add("is-in");
          sessionBar.classList.add("is-in");
          panel?.classList.add("is-in");
          document.querySelector(".lead-site-foot")?.classList.add("is-in");
        });
      });
    }
    if (statusEl) statusEl.style.display = "none";
    if (drill) drill.hidden = true;
    if (closerList) closerList.hidden = false;
    renderOverview(data);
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
    return mo ? `${mo} mes${mo === 1 ? "" : "es"}` : "";
  }

  function ageLabel(lead) {
    if (!lead?.createdAt) return "";
    const created = new Date(lead.createdAt);
    if (Number.isNaN(created.getTime())) return "";
    const ago = formatDuration(Date.now() - created.getTime());
    return ago ? `Enviado hace ${ago}` : "";
  }

  function renderDrillLeads(leads) {
    if (!drillList) return;
    drillList.innerHTML = "";
    if (!leads.length) {
      if (drillEmpty) drillEmpty.hidden = false;
      return;
    }
    if (drillEmpty) drillEmpty.hidden = true;
    for (const lead of leads) {
      const li = document.createElement("li");
      li.className = "auth-lead-item";
      const age = ageLabel(lead);
      li.innerHTML = `
        <div class="auth-lead-item__main">
          <strong>${escapeHtml(lead.name || "Sin nombre")}</strong>
          <span class="auth-lead-item__meta">${escapeHtml(lead.pipeline || "—")}${
            lead.codigo ? ` · ${escapeHtml(lead.codigo)}` : ""
          }${age ? ` · ${escapeHtml(age)}` : ""}</span>
        </div>
        <span class="auth-lead-item__claim">${escapeHtml(lead.claimStatus || "")}</span>
      `;
      drillList.appendChild(li);
    }
  }

  async function loadDrill() {
    if (!drillName) return;
    const res = await fetch(
      `${API_BASE}/admin/closer?name=${encodeURIComponent(drillName)}&filter=${encodeURIComponent(drillFilter)}`,
      { credentials: "include", headers: { Accept: "application/json" } }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return;
    renderDrillLeads(data.leads || []);
  }

  function openDrill(name) {
    drillName = name;
    drillFilter = "all";
    if (drillTitle) drillTitle.textContent = name;
    if (closerList) closerList.hidden = true;
    if (drill) drill.hidden = false;
    document.querySelectorAll("#drill-filters .auth-filter").forEach((b) => {
      const on = (b.dataset.filter || "all") === "all";
      b.classList.toggle("is-active", on);
    });
    loadDrill();
  }

  document.querySelectorAll("#drill-filters .auth-filter").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#drill-filters .auth-filter").forEach((b) => {
        b.classList.toggle("is-active", b === btn);
      });
      drillFilter = btn.dataset.filter || "all";
      loadDrill();
    });
  });

  drillBack?.addEventListener("click", () => {
    if (drill) drill.hidden = true;
    if (closerList) closerList.hidden = false;
    drillName = "";
  });

  logoutBtn?.addEventListener("click", async () => {
    try {
      await fetch(`${API_BASE}/admin/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch (_) {}
    loginRedirect();
  });

  (async () => {
    if (!(await checkMe())) {
      loginRedirect();
      return;
    }
    await loadOverview();
  })();
})();
