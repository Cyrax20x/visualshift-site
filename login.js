(function () {
  const API_BASE = window.VS_API_BASE || "http://127.0.0.1:8787";

  const params = new URLSearchParams(location.search);
  const nextRaw = params.get("next") || "";
  const next = nextRaw || "./profile.html";

  const form = document.getElementById("login-form");
  const userEl = document.getElementById("login-user");
  const pinEl = document.getElementById("login-pin");
  const errEl = document.getElementById("login-error");
  const submitBtn = document.getElementById("login-submit");
  const pinToggle = document.getElementById("login-pin-toggle");
  const authCard = document.querySelector(".auth-card");

  function upperField(el) {
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    el.value = String(el.value || "")
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");
    try {
      el.setSelectionRange(start, end);
    } catch (_) {}
  }

  userEl?.addEventListener("input", () => upperField(userEl));
  pinEl?.addEventListener("input", () => upperField(pinEl));

  pinToggle?.addEventListener("click", () => {
    if (!pinEl) return;
    const show = pinEl.type === "password";
    pinEl.type = show ? "text" : "password";
    pinToggle.setAttribute("aria-pressed", show ? "true" : "false");
    pinToggle.setAttribute("aria-label", show ? "Ocultar PIN" : "Mostrar PIN");
    pinToggle.title = show ? "Ocultar PIN" : "Mostrar PIN";
    pinToggle.classList.toggle("is-on", show);
  });

  function playEnter() {
    document.querySelector(".lead-top__brand")?.classList.add("is-in");
    authCard?.classList.add("is-in");
    document.querySelector(".lead-site-foot")?.classList.add("is-in");
  }

  requestAnimationFrame(() => {
    requestAnimationFrame(playEnter);
  });

  function showError(msg) {
    if (!errEl) return;
    errEl.hidden = !msg;
    errEl.textContent = msg || "";
  }

  function goAfterLogin(role) {
    if (role === "admin") {
      location.replace("./admin.html");
      return;
    }
    location.replace(next);
  }

  function markLoginSuccess(role) {
    submitBtn?.classList.add("is-sent");
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.setAttribute("aria-label", "Listo");
    }
    setTimeout(() => {
      document.body.classList.add("is-page-exit");
      setTimeout(() => goAfterLogin(role), 280);
    }, 620);
  }

  async function checkExisting() {
    try {
      const wantsAdmin = /admin\.html/i.test(next) || params.get("as") === "admin";
      if (wantsAdmin) {
        const admin = await fetch(`${API_BASE}/admin/me`, {
          credentials: "include",
          headers: { Accept: "application/json" },
        });
        if (admin.ok) {
          location.replace("./admin.html");
          return;
        }
      }
      const res = await fetch(`${API_BASE}/auth/me`, {
        credentials: "include",
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        location.replace(wantsAdmin ? "./profile.html" : next);
      }
    } catch (_) {}
  }

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    showError("");
    const username = String(userEl?.value || "")
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");
    const pin = String(pinEl?.value || "")
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");
    if (!username || !pin) {
      showError("Completa usuario y PIN.");
      return;
    }
    if (username !== "ADMIN" && pin.length !== 6 && pin.length !== 8) {
      showError("El PIN debe tener 6 u 8 caracteres.");
      return;
    }
    if (submitBtn) submitBtn.disabled = true;
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ username, pin }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        if (data.locked) {
          showError("Usuario bloqueado. Pedí desbloqueo al admin del panel.");
        } else if (typeof data.attemptsLeft === "number" && data.attemptsLeft > 0) {
          showError(
            `Usuario no permitido. Te quedan ${data.attemptsLeft} intento${
              data.attemptsLeft === 1 ? "" : "s"
            }.`
          );
        } else {
          showError(data.error || "Usuario no permitido");
        }
        if (submitBtn) submitBtn.disabled = false;
        return;
      }
      markLoginSuccess(data.role);
    } catch {
      showError("No se pudo conectar con el puente (:8787).");
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  checkExisting();
})();
