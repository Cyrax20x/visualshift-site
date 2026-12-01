/**
 * Ficha lead (interna) — ?t=TOKEN o ?demo=1
 */
(function () {
  const PIPELINE_STEPS = [
    "Tomado",
    "Contactado",
    "Negociación",
    "Seguimiento",
    "Cerrado",
    "Perdido",
  ];
  const PIPELINE_MAIN = PIPELINE_STEPS.filter((s) => s !== "Perdido");

  const params = new URLSearchParams(location.search);
  const hashParams = new URLSearchParams(String(location.hash || "").replace(/^#/, ""));
  const token = params.get("t") || hashParams.get("t") || "";
  // Solo demo explícito — sin token NO caemos a María Gómez
  const isDemo =
    params.get("demo") === "1" ||
    hashParams.get("demo") === "1";
  const demoWithMeet =
    params.get("meet") === "1" ||
    params.get("reunion") === "1" ||
    params.get("meeting") === "1" ||
    hashParams.get("meet") === "1" ||
    hashParams.get("reunion") === "1" ||
    hashParams.get("meeting") === "1";

  const API_BASE = window.VS_API_BASE || "http://127.0.0.1:8787";
  const CAL_LINK = "visual-shift-u3secn/30min";
  const CAL_LAYOUT = "month_view";

  const shell = document.getElementById("lead-shell");
  const mainEl = document.querySelector(".lead-main");
  const statusEl = document.getElementById("lead-status");
  const card = document.getElementById("lead-card");
  const declinedEl = document.getElementById("lead-declined");
  const btnRevisarLead = document.getElementById("btn-revisar-lead");
  const badge = document.getElementById("lead-badge");
  const eyebrow = document.getElementById("lead-eyebrow");
  const nameEl = document.getElementById("lead-name");
  const chipsEl = document.getElementById("lead-chips");
  const factsEl = document.getElementById("lead-facts");
  const meetSection = document.getElementById("lead-meet");
  const meetPanel = document.getElementById("lead-meet-panel");
  const meetCal = document.getElementById("lead-cal-embed");
  const meetLoading = document.getElementById("lead-cal-loading");
  const meetCodigoEl = document.getElementById("lead-meet-codigo");
  const btnSolicitarReunion = document.getElementById("btn-solicitar-reunion");
  const btnCerrarAgenda = document.getElementById("btn-cerrar-agenda");
  const actions = document.getElementById("lead-actions");
  const btnTomar = document.getElementById("btn-tomar");
  const btnNotar = document.getElementById("btn-notar");
  const resultEl = document.getElementById("lead-result");
  const pipelineEl = document.getElementById("lead-pipeline");
  const pipelineTrack = document.getElementById("lead-pipeline-track");
  const historyEl = document.getElementById("lead-history");
  const historyList = document.getElementById("lead-history-list");
  const historyToggle = document.getElementById("lead-history-toggle");
  const historyPanel = document.getElementById("lead-history-panel");
  const historyCount = document.getElementById("lead-history-count");
  const actorNombre = document.getElementById("actor-nombre");
  const actorApellido = document.getElementById("actor-apellido");
  const actorFields = document.getElementById("lead-actor-fields");
  const actionsHint = document.getElementById("lead-actions-hint");
  const actionsSession = document.getElementById("lead-actions-session");
  const sessionNav = document.getElementById("lead-session-nav");
  const sessionWho = document.getElementById("lead-session-who");
  const navGuest = document.getElementById("lead-nav-guest");
  const navSession = document.getElementById("lead-nav-session");
  const leadLogout = document.getElementById("lead-logout");
  const countActive = document.getElementById("lead-count-active");
  const countCerrado = document.getElementById("lead-count-cerrado");
  const countPerdido = document.getElementById("lead-count-perdido");

  let currentLead = null;
  let demoHistorial = [];
  let lastActor = "";
  let lastCodigo = "";
  let scheduleOpen = false;
  let calMountedFor = "";
  let bookingHandledKey = "";
  let sessionCloser = null;

  const DEMO_LEAD_BASE = {
    name: "María Gómez",
    email: "maria@marcaejemplo.com",
    phone: "+54 9 11 5555-0101",
    categoria: "Cotización",
    need: "Corto",
    plan: "",
    billing: "",
    estado: "Lead nuevo",
    codigo: "",
    fecha: "",
    meet: "",
    hasMeeting: false,
    claimStatus: "Abierta",
    assignedTo: "",
    pipeline: "",
    historial: [],
    role: "Socio",
    canClaim: true,
  };

  const DEMO_LEAD = demoWithMeet
    ? {
        ...DEMO_LEAD_BASE,
        name: "Lucas Fernández",
        email: "lucas@marcaejemplo.com",
        phone: "+54 9 11 4444-2222",
        estado: "Reunión agendada",
        codigo: "REUNION #0007",
        fecha: "2026-12-02 · 11:00 AR",
        meet: "https://meet.google.com/abc-defg-hij",
        hasMeeting: true,
      }
    : DEMO_LEAD_BASE;

  function setState(state, msg) {
    if (shell) shell.dataset.state = state;
    if (statusEl && msg) statusEl.textContent = msg;
  }

  function badgeClass(status) {
    if (status === "Tomada") return "is-taken";
    if (status === "Sin dueño") return "is-orphan";
    return "is-open";
  }

  function badgeLabel(lead) {
    if (lead.claimStatus === "Tomada") return "Tomada";
    if (lead.claimStatus === "Sin dueño") return "Sin dueño";
    return lead.hasMeeting ? "Abierta · con reunión" : "Abierta · sin reunión";
  }

  function redactHistorialLine(line) {
    // Oculta el nombre real: "fecha · Nombre · Etapa" → "fecha · Etapa"
    const parts = String(line || "")
      .split(" · ")
      .map((p) => p.trim())
      .filter(Boolean);
    if (parts.length >= 3) return `${parts[0]} · ${parts.slice(2).join(" · ")}`;
    return String(line || "");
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

  function summaryChips(lead) {
    const chips = [];
    const cat = displayCategoria(lead.categoria);
    if (cat) chips.push(cat);
    const need = displayNeed(lead.need);
    if (need) chips.push(need);
    const isSub = cat === "Suscripción" || /^plan$/i.test(String(lead.categoria || ""));
    if (isSub) {
      if (lead.billing) chips.push(lead.billing);
      if (lead.plan) chips.push(lead.plan);
    }
    return chips;
  }

  function factRows(lead) {
    // Tipo / qué busco / plan / facturación van en chips arriba
    return [
      ["Email", lead.email],
      ["Teléfono", lead.phone],
      ["Estado", lead.estado],
      ["Código", lead.codigo],
      ["Fecha", lead.fecha],
      ["Meet", lead.meet],
    ].filter(([, v]) => v);
  }

  function renderChips(lead) {
    if (!chipsEl) return;
    const chips = summaryChips(lead);
    if (!chips.length) {
      chipsEl.hidden = true;
      chipsEl.innerHTML = "";
      return;
    }
    chipsEl.hidden = false;
    chipsEl.innerHTML = chips
      .map((c) => `<span class="lead-chip">${escapeHtml(c)}</span>`)
      .join("");
  }

  function cleanNamePart(s) {
    return String(s || "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 40);
  }

  function actorFullName() {
    const n = cleanNamePart(actorNombre?.value);
    const a = cleanNamePart(actorApellido?.value);
    if (!n || !a) return "";
    return `${n} ${a}`;
  }

  function requireActor() {
    // Con sesión: el puente fuerza el nombre real vinculado; en UI no se muestra
    if (sessionCloser?.username || sessionCloser?.id) {
      lastActor = sessionCloser.username || "session";
      return lastActor;
    }
    const full = actorFullName();
    const badNombre = !cleanNamePart(actorNombre?.value);
    const badApellido = !cleanNamePart(actorApellido?.value);
    actorNombre?.classList.toggle("is-invalid", badNombre);
    actorApellido?.classList.toggle("is-invalid", badApellido);
    if (!full) {
      showResult("Completá nombre y apellido para continuar.", "is-warn");
      (badNombre ? actorNombre : actorApellido)?.focus();
      return "";
    }
    lastActor = full;
    try {
      localStorage.setItem("vs_lead_actor", JSON.stringify({
        nombre: cleanNamePart(actorNombre.value),
        apellido: cleanNamePart(actorApellido.value),
      }));
    } catch (_) {}
    return full;
  }

  function restoreActor() {
    if (sessionCloser) {
      applySessionActor(sessionCloser);
      return;
    }
    try {
      const raw = localStorage.getItem("vs_lead_actor");
      if (!raw) return;
      const data = JSON.parse(raw);
      if (actorNombre && data.nombre) actorNombre.value = data.nombre;
      if (actorApellido && data.apellido) actorApellido.value = data.apellido;
      lastActor = actorFullName();
    } catch (_) {}
  }

  function applySessionActor(closer) {
    if (!closer) return;
    sessionCloser = closer;
    if (actorFields) {
      actorFields.hidden = true;
      actorFields.classList.add("is-locked");
    }
    if (actionsHint) actionsHint.hidden = true;
    if (actionsSession) actionsSession.hidden = true;
    if (navGuest) navGuest.hidden = true;
    if (navSession) {
      navSession.hidden = false;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          document.querySelector(".lead-top__brand")?.classList.add("is-in");
          navSession.classList.add("is-in");
          document.querySelector(".lead-site-foot")?.classList.add("is-in");
        });
      });
    }
    if (sessionWho) sessionWho.textContent = closer.username || "Usuario";
    if (sessionNav) sessionNav.classList.add("is-authed");
    lastActor = closer.username || "session";
    loadSessionStats();
  }

  async function loadSessionStats() {
    try {
      const res = await fetch(`${API_BASE}/profile/leads?filter=active`, {
        credentials: "include",
        headers: { Accept: "application/json" },
      });
      if (!res.ok) return;
      const data = await res.json();
      const stats = data.stats || {};
      if (countActive) countActive.textContent = String(stats.active ?? 0);
      if (countCerrado) countCerrado.textContent = String(stats.cerrado ?? 0);
      if (countPerdido) countPerdido.textContent = String(stats.perdido ?? 0);
    } catch (_) {}
  }

  async function logoutSession() {
    try {
      await fetch(`${API_BASE}/auth/logout`, {
        method: "POST",
        credentials: "include",
        headers: { Accept: "application/json" },
      });
    } catch (_) {}
    document.body.classList.add("is-page-exit");
    setTimeout(() => location.replace("./login.html"), 280);
  }

  function loginRedirect() {
    const next = encodeURIComponent(location.href);
    location.replace(`./login.html?next=${next}`);
  }

  async function ensureSession() {
    try {
      const res = await fetch(`${API_BASE}/auth/me`, {
        credentials: "include",
        headers: { Accept: "application/json" },
      });
      if (!res.ok) {
        loginRedirect();
        return null;
      }
      const data = await res.json();
      if (!data.closer) {
        loginRedirect();
        return null;
      }
      applySessionActor(data.closer);
      return data.closer;
    } catch {
      setState("error", "No se pudo verificar la sesión. ¿Está el puente en :8787?");
      return null;
    }
  }

  leadLogout?.addEventListener("click", logoutSession);

  actorNombre?.addEventListener("input", () => actorNombre.classList.remove("is-invalid"));
  actorApellido?.addEventListener("input", () => actorApellido.classList.remove("is-invalid"));

  function setHistoryOpen(open) {
    if (!historyToggle || !historyPanel) return;
    historyToggle.setAttribute("aria-expanded", open ? "true" : "false");
    historyToggle.classList.toggle("is-open", open);
    historyPanel.hidden = !open;
  }

  historyToggle?.addEventListener("click", () => {
    const open = historyToggle.getAttribute("aria-expanded") !== "true";
    setHistoryOpen(open);
  });

  function renderHistory(lines) {
    const list = Array.isArray(lines) ? lines : [];
    if (!list.length) {
      historyEl.hidden = true;
      historyList.innerHTML = "";
      if (historyCount) historyCount.textContent = "";
      setHistoryOpen(false);
      return;
    }
    historyEl.hidden = false;
    if (historyCount) historyCount.textContent = `(${list.length})`;
    historyList.innerHTML = list
      .slice()
      .reverse()
      .map((line) => `<li>${escapeHtml(redactHistorialLine(line))}</li>`)
      .join("");
    // Cerrado por defecto; si ya estaba abierto, se mantiene
    if (historyToggle?.getAttribute("aria-expanded") !== "true") {
      setHistoryOpen(false);
    }
  }

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function normalizePipeline(stage) {
    const s = String(stage || "").trim();
    if (s === "Propuesta" || s === "Presupuesto") return "Seguimiento";
    if (s === "Reunión") return "Negociación";
    return s;
  }

  function pipelineIndex(stage) {
    return PIPELINE_MAIN.indexOf(normalizePipeline(stage));
  }

  function formatMeetWhen(iso) {
    if (!iso) return "";
    try {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return String(iso);
      return d.toLocaleString("es-AR", {
        timeZone: "America/Argentina/Buenos_Aires",
        dateStyle: "medium",
        timeStyle: "short",
      }) + " AR";
    } catch (_) {
      return String(iso);
    }
  }

  function ensureCalBoot() {
    if (typeof window.Cal === "function" && window.Cal.__vsLeadBooted) return;
    (function (C, A, L) {
      let p = function (a, ar) {
        a.q.push(ar);
      };
      let d = C.document;
      C.Cal =
        C.Cal ||
        function () {
          let cal = C.Cal;
          let ar = arguments;
          if (!cal.loaded) {
            cal.ns = {};
            cal.q = cal.q || [];
            d.head.appendChild(d.createElement("script")).src = A;
            cal.loaded = true;
          }
          if (ar[0] === L) {
            const api = function () {
              p(api, arguments);
            };
            const namespace = ar[1];
            api.q = api.q || [];
            if (typeof namespace === "string") {
              cal.ns[namespace] = cal.ns[namespace] || api;
              p(cal.ns[namespace], ar);
              p(cal, ["initNamespace", namespace]);
            } else p(cal, ar);
            return;
          }
          p(cal, ar);
        };
    })(window, "https://app.cal.com/embed/embed.js", "init");
    window.Cal("init", { origin: "https://cal.com" });
    window.Cal.__vsLeadBooted = true;
  }

  function nextDemoCodigo() {
    let n = 1;
    try {
      n = Number(localStorage.getItem("vs_lead_demo_codigo") || "0") + 1;
      localStorage.setItem("vs_lead_demo_codigo", String(n));
    } catch (_) {
      n = Math.floor(Math.random() * 90) + 10;
    }
    return `REUNION #${String(n).padStart(4, "0")}`;
  }

  function showMeetCodigo(codigo) {
    if (!meetCodigoEl) return;
    if (!codigo) {
      meetCodigoEl.hidden = true;
      meetCodigoEl.textContent = "";
      return;
    }
    meetCodigoEl.hidden = false;
    meetCodigoEl.textContent = codigo;
  }

  function resolveScheduleActor(requireName) {
    const fromFields = actorFullName();
    const who =
      fromFields ||
      lastActor ||
      String(currentLead?.assignedTo || "").trim();
    if (who) {
      lastActor = who;
      return who;
    }
    if (requireName) return requireActor();
    return "";
  }

  async function reserveReunionCodigo(email) {
    if (!email) return "";
    try {
      const res = await fetch(API_BASE, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ action: "reserve-codigo", email }),
      });
      if (!res.ok) return "";
      const data = await res.json().catch(() => ({}));
      lastCodigo = data?.codigo || "";
      return lastCodigo;
    } catch (_) {
      return "";
    }
  }

  function notifyNotionBooking(data, actor) {
    const email = (data?.email || currentLead?.email || "").trim();
    if (!email) return;
    fetch(API_BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        action: "booking",
        email,
        name: currentLead?.name || undefined,
        attendeeName: currentLead?.name || data?.title || undefined,
        startTime: data?.startTime,
        endTime: data?.endTime,
        videoCallUrl: data?.videoCallUrl,
        title: data?.title,
        uid: data?.uid,
        status: data?.status,
        codigo: lastCodigo || currentLead?.codigo || undefined,
        actor: actor || undefined,
      }),
      keepalive: true,
    }).catch(() => {});
  }

  function bindCalBookingEvents() {
    if (!window.Cal || window.Cal.__vsLeadBookingBound) return;
    try {
      // Solo V2: el evento legacy también dispara y duplicaba el historial
      window.Cal("on", {
        action: "bookingSuccessfulV2",
        callback: (e) => onLeadBookingSuccessful(e?.detail || {}),
      });
      window.Cal.__vsLeadBookingBound = true;
    } catch (_) {}
  }

  function onLeadBookingSuccessful(detail) {
    const data = detail?.data || detail || {};
    const codigo = lastCodigo || currentLead?.codigo || "";
    const uid = String(data.uid || data.bookingUid || data.id || "").trim();
    const dedupeKey = `${uid || "ok"}|${codigo || ""}|${currentLead?.email || ""}`;
    if (bookingHandledKey === dedupeKey) return;
    bookingHandledKey = dedupeKey;

    const actor =
      resolveScheduleActor(false) ||
      String(currentLead?.assignedTo || "").trim() ||
      "Equipo";
    meetCal?.classList.add("is-booked");
    notifyNotionBooking(
      {
        ...data,
        email: currentLead?.email,
      },
      actor
    );

    const meetUrl =
      data.videoCallUrl ||
      data?.meetingUrl ||
      currentLead?.meet ||
      "";
    const when = formatMeetWhen(data.startTime || data.start);
    const stamp = new Date().toISOString().replace("T", " ").slice(0, 16);
    const histLine = `${stamp} UTC · ${actor} · Agendó reunión${
      codigo ? ` · ${codigo}` : ""
    }`;
    const prevHist = Array.isArray(currentLead?.historial)
      ? currentLead.historial
      : demoHistorial;
    // Evitar doble línea idéntica (Cal a veces re-dispara)
    const already =
      prevHist.length &&
      /Agendó reunión/i.test(prevHist[prevHist.length - 1]) &&
      (!codigo || prevHist[prevHist.length - 1].includes(codigo));
    const historial = already ? prevHist : [...prevHist, histLine];
    if (isDemo && !token) demoHistorial = historial;

    const next = {
      ...(currentLead || DEMO_LEAD),
      hasMeeting: true,
      estado: "Reunión agendada",
      meet: meetUrl || "https://meet.google.com/",
      fecha: when || currentLead?.fecha || "",
      codigo: codigo || currentLead?.codigo || "",
      historial,
      claimStatus: currentLead?.claimStatus || "Tomada",
      assignedTo: currentLead?.assignedTo || actor,
      canClaim: false,
    };
    if (isDemo && !token) {
      render(next);
      closeSchedule();
      return;
    }
    closeSchedule();
    if (token) loadReal();
    else render(next);
  }

  function mountCalInline(name, email, codigo) {
    if (!meetCal) return;
    const mount = document.createElement("div");
    mount.id = "lead-cal-embed-inner";
    mount.className = "lead-meet__cal-mount";
    meetCal.innerHTML = "";
    meetCal.classList.remove("is-booked");
    meetCal.appendChild(mount);
    if (meetLoading) {
      meetLoading.hidden = false;
      meetCal.appendChild(meetLoading);
    }

    window.Cal("inline", {
      elementOrSelector: "#lead-cal-embed-inner",
      calLink: CAL_LINK,
      config: {
        layout: CAL_LAYOUT,
        theme: "dark",
        ...(name ? { name } : {}),
        ...(email ? { email } : {}),
        ...(codigo
          ? {
              codigo,
              notes: codigo,
            }
          : {}),
      },
    });
    window.Cal("ui", {
      theme: "dark",
      layout: CAL_LAYOUT,
      hideEventTypeDetails: false,
      hideBranding: true,
      styles: { branding: { brandColor: "#2e8add" } },
    });
    bindCalBookingEvents();
    calMountedFor = `${email}|${codigo || ""}`;
    window.setTimeout(() => {
      if (meetLoading) meetLoading.hidden = true;
    }, 1200);
  }

  function setSchedulingLayout(open) {
    scheduleOpen = open;
    mainEl?.classList.toggle("is-scheduling", open);
    card?.classList.toggle("is-scheduling", open);
    btnSolicitarReunion?.classList.toggle("is-open", open);
    if (meetPanel) meetPanel.hidden = !open;
  }

  function closeSchedule() {
    setSchedulingLayout(false);
  }

  async function openSchedule() {
    if (!currentLead) return;
    const actor = resolveScheduleActor(true);
    if (!actor) return;

    setSchedulingLayout(true);
    meetPanel?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    ensureCalBoot();
    if (meetLoading) {
      meetLoading.hidden = false;
      if (!meetCal.contains(meetLoading)) meetCal.appendChild(meetLoading);
    }

    let codigo =
      currentLead.codigo ||
      lastCodigo ||
      (await reserveReunionCodigo(currentLead.email));
    if (!codigo) codigo = nextDemoCodigo();
    lastCodigo = codigo;
    showMeetCodigo(codigo);

    // Mostrar código ya en facts (aunque aún no haya Meet)
    if (currentLead.codigo !== codigo) {
      currentLead = { ...currentLead, codigo };
      // Re-render facts only without closing panel
      factsEl.innerHTML = "";
      for (const [k, v] of factRows(currentLead)) {
        const row = document.createElement("div");
        row.className = "lead-facts__row";
        const isUrl = /^https?:\/\//i.test(String(v));
        row.innerHTML =
          `<dt>${k}</dt><dd>` +
          (isUrl
            ? `<a href="${escapeHtml(v)}" target="_blank" rel="noopener noreferrer">${escapeHtml(v)}</a>`
            : escapeHtml(v)) +
          `</dd>`;
        factsEl.appendChild(row);
      }
    }

    const key = `${currentLead.email}|${codigo || ""}`;
    if (calMountedFor === key && meetCal?.querySelector("#lead-cal-embed-inner")) {
      if (meetLoading) meetLoading.hidden = true;
      return;
    }
    window.setTimeout(() => {
      try {
        mountCalInline(currentLead.name, currentLead.email, codigo);
      } catch (err) {
        console.warn("[lead] Cal mount:", err);
        if (meetLoading) {
          meetLoading.hidden = false;
          meetLoading.querySelector("span:last-child") &&
            (meetLoading.querySelector("span:last-child").textContent =
              "No se pudo cargar Cal. Reintentá.");
        }
      }
    }, 80);
  }

  function renderMeetRequest(lead) {
    if (!meetSection) return;
    // Solo cuando alguien ya tomó el lead y todavía no hay reunión
    const show =
      lead &&
      !lead.hasMeeting &&
      lead.claimStatus === "Tomada";
    meetSection.hidden = !show;
    if (!show) {
      closeSchedule();
      showMeetCodigo("");
      return;
    }
    if (lead.codigo) showMeetCodigo(lead.codigo);
    if (!scheduleOpen) setSchedulingLayout(false);
  }

  btnSolicitarReunion?.addEventListener("click", () => {
    if (scheduleOpen) closeSchedule();
    else openSchedule();
  });
  btnCerrarAgenda?.addEventListener("click", () => closeSchedule());

  function renderPipeline(lead) {
    const taken = lead.claimStatus === "Tomada";
    pipelineEl.hidden = !taken;
    if (!taken) {
      pipelineTrack.innerHTML = "";
      return;
    }

    const current = normalizePipeline(lead.pipeline || "Tomado");
    const curIdx = pipelineIndex(current);
    const lost = current === "Perdido";
    const closed = current === "Cerrado";
    const locked = lost || closed;
    const fillPct = lost
      ? 0
      : closed || curIdx < 0
        ? closed
          ? 100
          : 0
        : PIPELINE_MAIN.length <= 1
          ? 100
          : (curIdx / (PIPELINE_MAIN.length - 1)) * 100;

    pipelineTrack.className =
      "lead-timeline" +
      (closed ? " is-locked is-closed" : "") +
      (lost ? " is-locked is-lost" : "");
    pipelineTrack.innerHTML = "";
    pipelineTrack.setAttribute("role", "list");

    const body = document.createElement("div");
    body.className = "lead-timeline__body";

    const rail = document.createElement("div");
    rail.className = "lead-timeline__rail";
    rail.setAttribute("aria-hidden", "true");
    if (closed) rail.classList.add("is-closed");
    if (lost) rail.classList.add("is-lost");
    const fill = document.createElement("div");
    fill.className = "lead-timeline__fill";
    fill.style.width = `${fillPct}%`;
    rail.appendChild(fill);
    body.appendChild(rail);

    const steps = document.createElement("ol");
    steps.className = "lead-timeline__steps";

    PIPELINE_MAIN.forEach((step, idx) => {
      const li = document.createElement("li");
      li.className = "lead-timeline__item";
      li.setAttribute("role", "listitem");

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lead-timeline__node";
      btn.dataset.stage = step;
      btn.setAttribute("aria-label", step);
      btn.disabled = locked;

      if (closed) {
        btn.classList.add(idx <= curIdx || step === "Cerrado" ? "is-done" : "is-muted");
        if (step === "Cerrado") btn.classList.add("is-current", "is-closed");
      } else if (lost) {
        btn.classList.add("is-muted");
      } else if (step === current) {
        btn.classList.add("is-current");
      } else if (curIdx >= 0 && idx < curIdx) {
        btn.classList.add("is-done");
      } else {
        btn.classList.add("is-todo");
      }

      btn.innerHTML =
        `<span class="lead-timeline__dot" aria-hidden="true"></span>` +
        `<span class="lead-timeline__name">${escapeHtml(step)}</span>`;
      if (!locked) btn.addEventListener("click", () => setProgress(step));
      li.appendChild(btn);
      steps.appendChild(li);
    });

    body.appendChild(steps);

    if (locked) {
      const lock = document.createElement("div");
      lock.className =
        "lead-timeline__lock" + (closed ? " is-closed" : " is-lost");
      lock.setAttribute("role", "status");
      lock.innerHTML = closed
        ? `<strong>Cerrado</strong>`
        : `<strong>Perdido</strong>`;
      body.appendChild(lock);
    }

    pipelineTrack.appendChild(body);

    if (!locked) {
      const lostBtn = document.createElement("button");
      lostBtn.type = "button";
      lostBtn.className = "lead-timeline__lost";
      lostBtn.dataset.stage = "Perdido";
      lostBtn.textContent = "Perdido";
      lostBtn.addEventListener("click", () => setProgress("Perdido"));
      pipelineTrack.appendChild(lostBtn);
    } else {
      const alt = document.createElement("button");
      alt.type = "button";
      alt.className = "lead-timeline__alt";
      if (closed) {
        alt.textContent = "El cliente concluyó el contrato";
        alt.addEventListener("click", () => setProgress("Perdido"));
      } else {
        alt.textContent = "El cliente volvió a mostrar interés";
        alt.addEventListener("click", () => setProgress("Tomado"));
      }
      pipelineTrack.appendChild(alt);
    }
  }

  function render(lead) {
    currentLead = lead;
    clearDeclined();

    nameEl.textContent = lead.name || "Sin nombre";

    if (eyebrow) {
      if (lead.claimStatus === "Tomada") eyebrow.textContent = "Lead a cargo";
      else if (lead.claimStatus === "Sin dueño") eyebrow.textContent = "Lead sin dueño";
      else eyebrow.textContent = "Hay un nuevo lead";
    }

    badge.textContent = badgeLabel(lead);
    badge.className = `lead-card__badge ${badgeClass(lead.claimStatus)}`;
    renderChips(lead);

    factsEl.innerHTML = "";
    for (const [k, v] of factRows(lead)) {
      const row = document.createElement("div");
      row.className = "lead-facts__row";
      const isUrl = /^https?:\/\//i.test(String(v));
      row.innerHTML =
        `<dt>${k}</dt><dd>` +
        (isUrl
          ? `<a href="${escapeHtml(v)}" target="_blank" rel="noopener noreferrer">${escapeHtml(v)}</a>`
          : escapeHtml(v)) +
        `</dd>`;
      factsEl.appendChild(row);
    }

    const open = lead.claimStatus === "Abierta" && lead.canClaim !== false;
    actions.hidden = !open;
    if (lead.claimStatus === "Tomada") clearResult();

    renderMeetRequest(lead);
    renderPipeline(lead);
    renderHistory(lead.historial);

    card.hidden = false;
    requestAnimationFrame(() => card.classList.add("is-visible"));
    setState("ready");
  }

  function showResult(html, cls) {
    if (!resultEl) return;
    resultEl.hidden = false;
    resultEl.className = `lead-result ${cls || "is-ok"}`;
    resultEl.innerHTML = html;
  }

  function clearResult() {
    if (!resultEl) return;
    resultEl.hidden = true;
    resultEl.innerHTML = "";
    resultEl.className = "lead-result";
  }

  function showDeclined() {
    card?.classList.remove("is-scheduling");
    mainEl?.classList.remove("is-scheduling");
    if (declinedEl) declinedEl.hidden = false;
    if (actions) actions.hidden = true;
    if (meetSection) meetSection.hidden = true;
    closeSchedule();
    clearResult();
    // Un frame para que el CSS anime desde el estado inicial
    requestAnimationFrame(() => {
      requestAnimationFrame(() => card?.classList.add("is-declined"));
    });
  }

  function clearDeclined() {
    card?.classList.remove("is-declined");
    if (!declinedEl) return;
    // Esperar fade-out antes de ocultar
    window.setTimeout(() => {
      if (!card?.classList.contains("is-declined")) declinedEl.hidden = true;
    }, 480);
  }

  async function revisarLeadDisponible() {
    clearDeclined();
    clearResult();

    if (isDemo && !token) {
      // Demo: vuelve a estado abierto para poder tomar
      render({
        ...DEMO_LEAD,
        claimStatus: "Abierta",
        assignedTo: "",
        pipeline: "",
        historial: [],
        canClaim: true,
      });
      demoHistorial = [];
      setState("ready");
      return;
    }

    if (!token) {
      setState("error", "Falta el link del mail (?t=…).");
      return;
    }

    setState("loading", "Revisando disponibilidad…");
    try {
      const res = await fetch(`${API_BASE}/lead?t=${encodeURIComponent(token)}`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setState("error", data.error || "No se pudo revisar el lead.");
        return;
      }
      const lead = data.lead || data;
      render(lead);
      if (lead.claimStatus === "Tomada") {
        showResult(
          "Este lead ya tiene dueño.",
          "is-warn"
        );
      } else if (lead.claimStatus === "Sin dueño") {
        showResult("Este lead quedó sin dueño.", "is-warn");
      } else {
        setState("ready");
      }
    } catch (_) {
      setState("error", "Error de red al revisar el lead.");
    }
  }

  btnRevisarLead?.addEventListener("click", () => revisarLeadDisponible());

  function setBusy(busy) {
    btnTomar.disabled = busy;
    btnNotar.disabled = busy;
    pipelineTrack?.querySelectorAll("button").forEach((b) => {
      b.disabled = busy;
    });
  }

  async function loadReal() {
    setState("loading", "Cargando ficha…");
    const res = await fetch(`${API_BASE}/lead?t=${encodeURIComponent(token)}`);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setState("error", data.error || "No se pudo cargar el lead.");
      return;
    }
    render(data.lead || data);
  }

  async function act(action) {
    const actor = requireActor();
    if (!actor) return;

    if (isDemo && !token) {
      setBusy(true);
      if (action === "tomar") {
        actions.hidden = true;
        const when = new Date().toISOString().replace("T", " ").slice(0, 16);
        demoHistorial = [`${when} UTC · ${actor} · Tomado`];
        render({
          ...DEMO_LEAD,
          claimStatus: "Tomada",
          assignedTo: actor,
          pipeline: "Tomado",
          historial: demoHistorial,
          canClaim: false,
        });
        clearResult();
      } else {
        const when = new Date().toISOString().replace("T", " ").slice(0, 16);
        demoHistorial = [...demoHistorial, `${when} UTC · ${actor} · No tomó`];
        showDeclined();
      }
      setState("done");
      setBusy(false);
      return;
    }

    setBusy(true);
    try {
      const res = await fetch(`${API_BASE}/lead-action`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ t: token, action, actor }),
      });
      if (res.status === 401) {
        loginRedirect();
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showResult(data.error || "No se pudo completar la acción.", "is-warn");
        setBusy(false);
        return;
      }
      actions.hidden = true;
      if (data.claimed) {
        clearResult();
        await loadReal();
      } else if (data.declined) {
        showDeclined();
        setState("done");
      } else if (data.ok === false) {
        showResult(data.message || "No se pudo completar.", "is-warn");
      } else {
        clearResult();
        await loadReal();
      }
    } catch (err) {
      showResult("Error de red. Probá de nuevo.", "is-warn");
    }
    setBusy(false);
  }

  let progressInFlight = false;

  async function setProgress(stage) {
    if (!PIPELINE_STEPS.includes(stage)) return;
    if (progressInFlight) return;
    if (currentLead && normalizePipeline(currentLead.pipeline || "") === stage) return;

    const actor =
      lastActor ||
      actorFullName() ||
      currentLead?.assignedTo ||
      "";
    const when = new Date().toISOString().replace("T", " ").slice(0, 16);
    const who = actor || "Equipo";
    const histLine = `${when} UTC · ${who} · ${stage}`;

    if (isDemo && !token) {
      demoHistorial = [...demoHistorial, histLine];
      render({
        ...(currentLead || DEMO_LEAD),
        claimStatus: "Tomada",
        assignedTo: currentLead?.assignedTo || who,
        pipeline: stage,
        historial: demoHistorial,
        canClaim: false,
      });
      clearResult();
      return;
    }

    // Optimistic UI: la barra responde al toque; Notion sincroniza detrás
    const prevPipeline = currentLead?.pipeline || "";
    const prevHistorial = Array.isArray(currentLead?.historial)
      ? [...currentLead.historial]
      : [];
    if (currentLead) {
      currentLead.pipeline = stage;
      currentLead.historial = [...prevHistorial, histLine];
      renderPipeline(currentLead);
      renderHistory(currentLead.historial);
      clearResult();
    }

    progressInFlight = true;
    try {
      const res = await fetch(`${API_BASE}/lead-progress`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ t: token, stage, actor: actor || undefined }),
      });
      if (res.status === 401) {
        loginRedirect();
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (currentLead) {
          currentLead.pipeline = prevPipeline;
          currentLead.historial = prevHistorial;
          renderPipeline(currentLead);
          renderHistory(currentLead.historial);
        }
        showResult(data.error || "No se pudo actualizar el progreso.", "is-warn");
        return;
      }
      if (currentLead) {
        currentLead.pipeline = data.pipeline || stage;
        currentLead.historial = data.historial || currentLead.historial;
        renderHistory(currentLead.historial);
      } else {
        await loadReal();
      }
    } catch {
      if (currentLead) {
        currentLead.pipeline = prevPipeline;
        currentLead.historial = prevHistorial;
        renderPipeline(currentLead);
        renderHistory(currentLead.historial);
      }
      showResult("Error de red al actualizar progreso.", "is-warn");
    } finally {
      progressInFlight = false;
    }
  }

  btnTomar?.addEventListener("click", () => act("tomar"));
  btnNotar?.addEventListener("click", () => act("notar"));

  function playPageEnter() {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.querySelector(".lead-top__brand")?.classList.add("is-in");
        document.querySelector(".lead-site-foot")?.classList.add("is-in");
        document.getElementById("lead-nav-guest")?.classList.add("is-in");
      });
    });
  }

  (async function boot() {
    playPageEnter();
    if (isDemo && !token) {
      // Demo: si hay sesión, igual mostramos barra de perfil
      try {
        const res = await fetch(`${API_BASE}/auth/me`, {
          credentials: "include",
          headers: { Accept: "application/json" },
        });
        if (res.ok) {
          const data = await res.json();
          if (data.closer) applySessionActor(data.closer);
        }
      } catch (_) {}
      restoreActor();
      render(DEMO_LEAD);
      return;
    }
    if (!token) {
      setState("error", "Falta el link del mail (?t=…). Para ver el diseño: lead.html?demo=1");
      return;
    }
    const sess = await ensureSession();
    if (!sess) return;
    restoreActor();
    loadReal();
  })();
})();
