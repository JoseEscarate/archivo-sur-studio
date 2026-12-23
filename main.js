/* ======================== MENÚ MÓVIL ======================== */
const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-navigation");

if (menuToggle && navigation) {
  const closeMenu = () => {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menú");
    navigation.classList.remove("is-open");
  };

  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Abrir menú" : "Cerrar menú");
    navigation.classList.toggle("is-open", !isOpen);
  });

  navigation.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
    }
  });
}

/* ======================== AÑO ACTUAL ======================== */
const currentYear = document.querySelector("#current-year");
if (currentYear) {
  currentYear.textContent = String(new Date().getFullYear());
}

/* ======================== FILTROS DE BITÁCORA ======================== */
const filterButtons = Array.from(document.querySelectorAll(".filter-chip"));
const journalEntries = Array.from(document.querySelectorAll(".journal-entry"));
const journalCount = document.querySelector("#journal-count");

if (filterButtons.length > 0 && journalEntries.length > 0) {
  const totalCount = journalEntries.length;

  const applyFilter = (topic) => {
    let visible = 0;
    journalEntries.forEach((entry) => {
      const topics = (entry.getAttribute("data-topics") || "").split(/\s+/);
      const matches = topic === "all" || topics.includes(topic);
      entry.hidden = !matches;
      if (matches) {
        visible += 1;
      }
    });

    filterButtons.forEach((btn) => {
      const active = btn.getAttribute("data-filter") === topic;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    if (journalCount) {
      const label = visible === 1 ? "columna" : "columnas";
      journalCount.textContent = `Mostrando ${visible} de ${totalCount} ${label}`;
    }
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyFilter(btn.getAttribute("data-filter") || "all");
    });
  });
}

/* ======================== BOTONES DE CARRUSEL ======================== */
journalEntries.forEach((entry) => {
  const gallery = entry.querySelector(".column-gallery");
  if (!gallery) {
    return;
  }
  const scrollBtns = entry.querySelectorAll("[data-scroll-dir]");
  scrollBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const dir = Number(btn.getAttribute("data-scroll-dir")) || 1;
      const step = Math.max(240, Math.round(gallery.clientWidth * 0.72));
      gallery.scrollBy({ left: dir * step, behavior: "smooth" });
    });
  });
});

/* ======================== VISOR AMPLIADO (LIGHTBOX) ======================== */
const lightbox = document.querySelector("#column-lightbox");
const lbImg = document.querySelector("#lightbox-img");
const lbCaption = document.querySelector("#lightbox-caption");
const lbTitle = document.querySelector("#lightbox-title");
const lbCounter = document.querySelector("#lightbox-counter");
const lbPrev = document.querySelector("#lightbox-prev");
const lbNext = document.querySelector("#lightbox-next");
const lbCloseTargets = document.querySelectorAll("[data-lightbox-close]");

if (lightbox && lbImg && lbCaption && lbTitle && lbCounter && lbPrev && lbNext) {
  let activeSlides = [];
  let activeIndex = 0;
  let activeTitle = "";
  let lastTrigger = null;
  let touchStartX = null;

  const pad2 = (n) => (n < 10 ? `0${n}` : String(n));

  const renderSlide = () => {
    const slide = activeSlides[activeIndex];
    if (!slide) {
      return;
    }
    lbTitle.textContent = activeTitle;
    lbCounter.textContent = `${pad2(activeIndex + 1)} / ${pad2(activeSlides.length)}`;
    lbImg.src = slide.src;
    lbImg.alt = slide.alt;
    lbCaption.textContent = slide.caption || slide.alt;
    lbPrev.disabled = activeIndex === 0;
    lbNext.disabled = activeIndex === activeSlides.length - 1;
  };

  const openLightbox = (entry, startIdx, triggerEl) => {
    const figures = Array.from(entry.querySelectorAll(".column-gallery figure"));
    activeSlides = figures
      .map((fig) => {
        const img = fig.querySelector("img");
        const cap = fig.querySelector("figcaption");
        if (!img) {
          return null;
        }
        return {
          src: img.getAttribute("src") || "",
          alt: img.getAttribute("alt") || "",
          caption: cap ? cap.textContent.trim() : ""
        };
      })
      .filter(Boolean);

    if (activeSlides.length === 0) {
      return;
    }

    activeTitle = entry.getAttribute("data-column-title") || "Bitácora";
    activeIndex = Math.max(0, Math.min(startIdx, activeSlides.length - 1));
    lastTrigger = triggerEl || null;

    renderSlide();
    lightbox.hidden = false;
    document.body.classList.add("lightbox-open");

    const closeBtn = lightbox.querySelector(".lightbox-close");
    if (closeBtn instanceof HTMLElement) {
      closeBtn.focus();
    }
  };

  const closeLightbox = () => {
    if (lightbox.hidden) {
      return;
    }
    lightbox.hidden = true;
    document.body.classList.remove("lightbox-open");
    if (lastTrigger instanceof HTMLElement) {
      lastTrigger.focus();
    }
  };

  const stepSlide = (delta) => {
    const nextIdx = activeIndex + delta;
    if (nextIdx >= 0 && nextIdx < activeSlides.length) {
      activeIndex = nextIdx;
      renderSlide();
    }
  };

  journalEntries.forEach((entry) => {
    const openBtn = entry.querySelector("[data-open-lightbox]");
    if (openBtn) {
      openBtn.addEventListener("click", () => openLightbox(entry, 0, openBtn));
    }

    const figures = Array.from(entry.querySelectorAll(".column-gallery figure"));
    const colTitle = entry.getAttribute("data-column-title") || "Bitácora";
    figures.forEach((fig, idx) => {
      fig.setAttribute("tabindex", "0");
      fig.setAttribute("role", "button");
      fig.setAttribute("aria-label", `Ampliar lámina ${idx + 1} de ${colTitle}`);
      fig.addEventListener("click", () => openLightbox(entry, idx, fig));
      fig.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openLightbox(entry, idx, fig);
        }
      });
    });
  });

  lbPrev.addEventListener("click", () => stepSlide(-1));
  lbNext.addEventListener("click", () => stepSlide(1));
  lbCloseTargets.forEach((el) => el.addEventListener("click", closeLightbox));

  document.addEventListener("keydown", (event) => {
    if (lightbox.hidden) {
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      closeLightbox();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      stepSlide(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      stepSlide(1);
    } else if (event.key === "Tab") {
      const focusables = Array.from(
        lightbox.querySelectorAll("button:not([disabled])")
      );
      if (focusables.length === 0) {
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  lightbox.addEventListener(
    "touchstart",
    (event) => {
      if (event.touches.length === 1) {
        touchStartX = event.touches[0].clientX;
      }
    },
    { passive: true }
  );

  lightbox.addEventListener(
    "touchend",
    (event) => {
      if (touchStartX === null || event.changedTouches.length === 0) {
        return;
      }
      const dx = event.changedTouches[0].clientX - touchStartX;
      touchStartX = null;
      if (Math.abs(dx) > 45) {
        stepSlide(dx < 0 ? 1 : -1);
      }
    },
    { passive: true }
  );
}
