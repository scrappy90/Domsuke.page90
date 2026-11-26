(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- Aviso "Copiado" ---------- */
  let toastTimer;
  function say(text) {
    const el = $("toast");
    if (!el) return;
    el.textContent = text;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand("copy");
        ta.remove();
        return ok;
      } catch (err2) {
        return false;
      }
    }
  }

  document.addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-copy]");
    if (!btn) return;
    const text = btn.dataset.copy;
    if (await copyText(text)) {
      say("Copiado: " + text);
      const original = btn.textContent;
      btn.textContent = "¡Listo!";
      setTimeout(() => { btn.textContent = original; }, 1400);
    } else {
      say("Selecciona y copia a mano: " + text);
    }
  });

  /* ---------- Menú: marca la sección actual (solo en inicio) ---------- */
  const navLinks = $$(".nav-link").filter((l) => (l.getAttribute("href") || "").startsWith("#"));
  const sections = navLinks.map((l) => document.querySelector(l.getAttribute("href")));
  if (navLinks.length) {
    const update = () => {
      let cur = 0;
      const line = window.innerHeight * 0.35;
      sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= line) cur = i; });
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY >= max - 4) cur = sections.length - 1;
      navLinks.forEach((l, i) => {
        l.classList.toggle("active", i === cur);
        if (i === cur) l.setAttribute("aria-current", "true"); else l.removeAttribute("aria-current");
      });
    };
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* ---------- Vista ampliada (solo en la galería) ---------- */


  function openLightbox(index) {
    if (!triggers[index]) return;
    lastFocus = document.activeElement;
    show(index);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    lbClose.focus({ preventScroll: true });
  }

  function closeLightbox() {
    if (lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  function step(dir) {
    show((current + dir + triggers.length) % triggers.length);
  }

  triggers.forEach((el, i) => {
    el.setAttribute("aria-label", "Ampliar: " + (el.dataset.title || "ilustración"));
    el.addEventListener("click", () => openLightbox(i));
  });

  const deep = location.hash.match(/^#obra-(\d+)$/);
  if (deep) openLightbox(parseInt(deep[1], 10) - 1);
  window.addEventListener("hashchange", () => {
    const m = location.hash.match(/^#obra-(\d+)$/);
    if (m && lightbox.hidden) openLightbox(parseInt(m[1], 10) - 1);
  });

  $$("[data-lb-close]").forEach((el) => el.addEventListener("click", closeLightbox));
  lbPrev.addEventListener("click", () => step(-1));
  lbNext.addEventListener("click", () => step(1));

  document.addEventListener("keydown", (e) => {
    if (lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowLeft") step(-1);
    else if (e.key === "ArrowRight") step(1);
    else if (e.key === "Tab") {
      const focusables = [lbClose, lbPrev, lbNext].filter((b) => !b.hidden);
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  let touchX = null;
  lightbox.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  lightbox.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    touchX = null;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  }, { passive: true });
})();
