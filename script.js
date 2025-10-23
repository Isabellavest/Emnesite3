///////////////// Compare slider: klik + drag + tastatur (virker på flere .compare på siden) ///////////////////
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".compare").forEach((root) => {
    const figure = root.querySelector(".compare-figure");
    if (!figure) return;

    // Marker JS-mode
    root.classList.remove("no-js");
    root.classList.add("has-js");

    // Initér, hvis ingen værdi sat
    if (!getComputedStyle(figure).getPropertyValue("--pos").trim()) {
      figure.style.setProperty("--pos", "50%");
    }

    // Beregn procent ud fra X-position
    function setPosFromClientX(clientX) {
      const r = figure.getBoundingClientRect();
      let pct = ((clientX - r.left) / r.width) * 100;
      if (isNaN(pct)) return;
      pct = Math.max(0, Math.min(100, pct));
      figure.style.setProperty("--pos", pct + "%");
    }

    // Klik → hop
    figure.addEventListener("click", (e) => setPosFromClientX(e.clientX));

    // Drag (pointer events = mus + touch + pen)
    function onMove(e) {
      setPosFromClientX(e.clientX);
    }
    function startDrag(e) {
      e.preventDefault();
      figure.setPointerCapture?.(e.pointerId);
      onMove(e);
      figure.addEventListener("pointermove", onMove);
    }
    function endDrag(e) {
      figure.releasePointerCapture?.(e.pointerId);
      figure.removeEventListener("pointermove", onMove);
    }
    figure.addEventListener("pointerdown", startDrag);
    figure.addEventListener("pointerup", endDrag);
    figure.addEventListener("pointercancel", endDrag);

    // Tastatur (venstre/højre pile)
    figure.tabIndex = 0;
    figure.addEventListener("keydown", (e) => {
      const step = 5;
      const cur =
        parseFloat(getComputedStyle(figure).getPropertyValue("--pos")) || 50;
      if (e.key === "ArrowLeft")
        figure.style.setProperty("--pos", Math.max(0, cur - step) + "%");
      if (e.key === "ArrowRight")
        figure.style.setProperty("--pos", Math.min(100, cur + step) + "%");
    });
  });
});
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".compare").forEach((root) => {
    const figure = root.querySelector(".compare-figure");
    if (!figure) return;

    root.classList.remove("no-js");
    root.classList.add("has-js");

    if (!getComputedStyle(figure).getPropertyValue("--pos").trim()) {
      figure.style.setProperty("--pos", "50%");
    }

    const setPosFromClientX = (clientX) => {
      const r = figure.getBoundingClientRect();
      let pct = ((clientX - r.left) / r.width) * 100;
      if (isNaN(pct)) return;
      pct = Math.max(0, Math.min(100, pct));
      figure.style.setProperty("--pos", pct + "%");
    };

    figure.addEventListener("click", (e) => setPosFromClientX(e.clientX));

    let dragging = false;
    const onMove = (e) => {
      if (!dragging) return;
      // på iOS/Safari kan preventDefault være nødvendigt for at stoppe scroll
      if (e.cancelable) e.preventDefault();
      setPosFromClientX(e.clientX);
    };
    const startDrag = (e) => {
      dragging = true;
      if (e.cancelable) e.preventDefault();
      setPosFromClientX(e.clientX);
      window.addEventListener("pointermove", onMove, { passive: false });
      window.addEventListener("pointerup", endDrag);
      window.addEventListener("pointercancel", endDrag);
    };
    const endDrag = () => {
      dragging = false;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", endDrag);
      window.removeEventListener("pointercancel", endDrag);
    };

    figure.addEventListener("pointerdown", startDrag, { passive: false });

    // Tastatur
    figure.tabIndex = 0;
    figure.addEventListener("keydown", (e) => {
      const step = 5;
      const cur =
        parseFloat(getComputedStyle(figure).getPropertyValue("--pos")) || 50;
      if (e.key === "ArrowLeft")
        figure.style.setProperty("--pos", Math.max(0, cur - step) + "%");
      if (e.key === "ArrowRight")
        figure.style.setProperty("--pos", Math.min(100, cur + step) + "%");
    });
  });
});

/////////////////////////////// BURGER MENU (menu.js) ///////////////////////////////
document.addEventListener("DOMContentLoaded", () => {
  const header = document.querySelector("header.site");
  const btn = header ? header.querySelector(".burger") : null;
  const nav =
    document.getElementById("site-nav") ||
    (header && header.querySelector(".main-nav"));
  if (!header || !btn || !nav) return;

  // sæt CSS-var så panelet starter lige under topbaren
  function setHdrVar() {
    document.documentElement.style.setProperty(
      "--hdr",
      header.offsetHeight + "px"
    );
  }
  setHdrVar();
  window.addEventListener("resize", setHdrVar);

  function openState(isOpen) {
    header.classList.toggle("menu-open", isOpen);
    btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    btn.setAttribute("aria-label", isOpen ? "Luk menu" : "Åbn menu");
    document.documentElement.classList.toggle("no-scroll", isOpen);
  }

  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    openState(!header.classList.contains("menu-open"));
  });

  // Accordion + luk ved klik på link
  nav.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a) return;
    const li = a.closest(".has-sub");
    const isMobile = window.matchMedia("(max-width:960px)").matches;

    if (isMobile && li && li.contains(a)) {
      e.preventDefault();
      li.classList.toggle("sub-open");
      return;
    }
    openState(false);
  });

  // Luk ved klik udenfor
  document.addEventListener("click", (e) => {
    if (!header.contains(e.target)) openState(false);
  });

  // ESC + skift til desktop
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") openState(false);
  });
  window.matchMedia("(min-width:961px)").addEventListener("change", (m) => {
    if (m.matches) openState(false);
  });
});

/////////////////////////////// 96 kommuner optælling ///////////////////////////////
document.addEventListener("DOMContentLoaded", () => {
  const counters = document.querySelectorAll(".js-count");
  if (!counters.length) return;

  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const easeOut = (t) => 1 - Math.pow(1 - t, 4); // blød easing

  const startCount = (el) => {
    const target = parseInt(el.dataset.target, 10) || 0;
    const duration = parseInt(el.dataset.duration || "1200", 10); // ms
    const from = parseInt(el.dataset.from || "0", 10);

    if (prefersReduced) {
      el.textContent = target.toLocaleString("da-DK");
      return;
    }

    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const value = Math.floor(from + (target - from) * easeOut(p));
      el.textContent = value.toLocaleString("da-DK");
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          startCount(entry.target);
          io.unobserve(entry.target); // kør kun én gang
        }
      });
    },
    { threshold: 0.4 }
  );

  counters.forEach((el) => io.observe(el));
});
