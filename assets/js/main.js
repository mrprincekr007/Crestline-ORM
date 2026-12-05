const CONTACT = {
  whatsapp: "",
  telegram: "",
  email: "support@crestlineorm.com"
};

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const waNumber = CONTACT.whatsapp.replace(/\D/g, "");
const telegramUser = CONTACT.telegram.replace(/^@/, "");

const hideContactLink = (link) => {
  const row = link.closest(".channel-row, li");
  (row || link).style.display = "none";
};

document.querySelectorAll("[data-channel]").forEach((link) => {
  const channel = link.dataset.channel;
  if (channel === "whatsapp" && waNumber) {
    link.href = `https://wa.me/${waNumber}`;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  } else if (channel === "telegram" && telegramUser) {
    link.href = `https://t.me/${telegramUser}`;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  } else if (channel === "email" && CONTACT.email) {
    link.href = `mailto:${CONTACT.email}`;
  } else {
    hideContactLink(link);
  }
});

const header = document.getElementById("siteHeader");
const nav = document.getElementById("primaryNav");
const navToggle = document.getElementById("navToggle");
const scrollProgress = document.getElementById("scrollProgress");
const cursorGlow = document.getElementById("cursorGlow");

const updateHeader = () => {
  if (header) header.classList.toggle("scrolled", window.scrollY > 12);
};

const updateProgress = () => {
  if (!scrollProgress) return;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
  scrollProgress.style.transform = `scaleX(${ratio})`;
};

updateHeader();
updateProgress();
window.addEventListener("scroll", updateHeader, { passive: true });
window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", updateProgress);

if (nav && navToggle) {
  const dropdownItems = [...nav.querySelectorAll(".nav-item.has-dropdown")];

  const closeDropdowns = (except = null) => {
    dropdownItems.forEach((item) => {
      if (item === except) return;
      item.classList.remove("is-open");
      item.querySelector(".nav-trigger")?.setAttribute("aria-expanded", "false");
    });
  };

  const closeNav = () => {
    nav.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    closeDropdowns();
  };

  navToggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    if (!isOpen) closeDropdowns();
  });

  dropdownItems.forEach((item) => {
    const trigger = item.querySelector(".nav-trigger");
    if (!trigger) return;

    trigger.addEventListener("click", () => {
      const willOpen = !item.classList.contains("is-open");
      closeDropdowns(item);
      item.classList.toggle("is-open", willOpen);
      trigger.setAttribute("aria-expanded", String(willOpen));
    });

    item.addEventListener("mouseenter", () => {
      if (window.innerWidth > 920) trigger.setAttribute("aria-expanded", "true");
    });

    item.addEventListener("mouseleave", () => {
      if (window.innerWidth <= 920) return;
      item.classList.remove("is-open");
      trigger.setAttribute("aria-expanded", "false");
    });
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeNav);
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".nav-item.has-dropdown")) closeDropdowns();
    if (!nav.classList.contains("open")) return;
    if (nav.contains(event.target) || navToggle.contains(event.target)) return;
    closeNav();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    closeDropdowns();
    if (nav.classList.contains("open")) {
      closeNav();
      navToggle.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 920) {
      closeNav();
      closeDropdowns();
    }
  });
}

const page = document.body.dataset.page || "";
const navGroupMap = {
  about: "company",
  faq: "company",
  contact: "company"
};
const activeNav = navGroupMap[page] || page;

document.querySelectorAll(".nav-link[data-nav]").forEach((link) => {
  const isActive = link.dataset.nav === activeNav;
  link.classList.toggle("is-active", isActive);
  if (isActive) {
    link.setAttribute("aria-current", "page");
  } else {
    link.removeAttribute("aria-current");
  }
});

const normalizePath = (pathname) => {
  const name = (pathname.split("/").pop() || "index").replace(/\.html$/i, "");
  return (name || "index").toLowerCase();
};

const currentFile = normalizePath(window.location.pathname);

document.querySelectorAll(".nav-dropdown-link").forEach((link) => {
  const url = new URL(link.href, window.location.href);
  const file = normalizePath(url.pathname);
  const hashMatches = !url.hash || url.hash === window.location.hash;
  link.classList.toggle("is-active", file === currentFile && hashMatches);
});

const revealItems = document.querySelectorAll(".reveal");

if (prefersReducedMotion) {
  revealItems.forEach((item) => item.classList.add("visible"));
} else if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("visible"));
}

const counters = document.querySelectorAll("[data-count]");

const animateCounter = (element) => {
  const target = Number(element.dataset.count);
  if (!Number.isFinite(target)) return;
  if (prefersReducedMotion) {
    element.textContent = String(target);
    return;
  }

  const duration = 1400;
  const start = performance.now();

  const step = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    element.textContent = String(Math.round(target * eased));
    if (progress < 1) requestAnimationFrame(step);
  };

  requestAnimationFrame(step);
};

if (counters.length && "IntersectionObserver" in window) {
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((counter) => counterObserver.observe(counter));
}

const faqItems = document.querySelectorAll(".faq-item");

faqItems.forEach((item) => {
  item.addEventListener("toggle", () => {
    if (!item.open) return;
    faqItems.forEach((other) => {
      if (other !== item) other.open = false;
    });
  });
});

const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
const platformTiles = Array.from(document.querySelectorAll(".platform-tile"));
const selectionBar = document.getElementById("selectionBar");
const selectionCount = document.getElementById("selectionCount");
const selectionHint = document.getElementById("selectionHint");
const clearSelection = document.getElementById("clearSelection");
const buildCase = document.getElementById("buildCase");
const selectedPlatforms = document.getElementById("selectedPlatforms");
const selectedChips = document.getElementById("selectedChips");
const platformInput = document.getElementById("platforms");
const intakeCard = document.getElementById("intakeCard");
const nameInput = document.getElementById("name");
const selected = new Set();

const updateSelection = () => {
  const count = selected.size;

  platformTiles.forEach((tile) => {
    const isSelected = selected.has(tile.dataset.platform);
    tile.classList.toggle("is-selected", isSelected);
    tile.setAttribute("aria-pressed", String(isSelected));
  });

  if (selectionCount) selectionCount.textContent = String(count);
  if (selectionBar) selectionBar.classList.toggle("is-active", count > 0);
  if (selectionHint) {
    selectionHint.textContent = count > 0
      ? "Ready to attach to your private intake."
      : "Tap platforms above to build your private case.";
  }
  if (buildCase) buildCase.disabled = count === 0;
  if (clearSelection) clearSelection.hidden = count === 0;
};

const renderSelectedChips = () => {
  if (!selectedChips || !selectedPlatforms) return;
  selectedChips.innerHTML = "";

  if (selected.size === 0) {
    selectedPlatforms.hidden = true;
    return;
  }

  selected.forEach((platform) => {
    const chip = document.createElement("span");
    chip.className = "selected-chip";
    chip.textContent = platform;
    selectedChips.appendChild(chip);
  });

  selectedPlatforms.hidden = false;
};

const queryPlatforms = new URLSearchParams(window.location.search).get("platforms");

if (queryPlatforms) {
  queryPlatforms
    .split(",")
    .map((platform) => platform.trim())
    .filter(Boolean)
    .forEach((platform) => selected.add(platform));

  if (platformInput) platformInput.value = Array.from(selected).join(", ");
  renderSelectedChips();

  if (window.history && window.history.replaceState) {
    window.history.replaceState({}, "", window.location.pathname + window.location.hash);
  }
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    filterButtons.forEach((item) => {
      const isActive = item === button;
      item.classList.toggle("is-active", isActive);
      item.setAttribute("aria-pressed", String(isActive));
    });

    platformTiles.forEach((tile) => {
      const show = filter === "all" || tile.dataset.category === filter;
      tile.classList.toggle("is-hidden", !show);
    });
  });
});

platformTiles.forEach((tile) => {
  tile.addEventListener("click", () => {
    const platform = tile.dataset.platform;
    if (selected.has(platform)) {
      selected.delete(platform);
    } else {
      selected.add(platform);
    }
    updateSelection();
  });
});

if (clearSelection) {
  clearSelection.addEventListener("click", () => {
    selected.clear();
    updateSelection();
  });
}

if (buildCase) {
  buildCase.addEventListener("click", () => {
    if (selected.size === 0) return;

    const platforms = Array.from(selected).join(", ");
    if (platformInput) platformInput.value = platforms;
    renderSelectedChips();

    if (document.body.dataset.page !== "contact") {
      window.location.href = `contact?platforms=${encodeURIComponent(platforms)}`;
      return;
    }

    const contactSection = document.getElementById("contact");
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
    }

    if (intakeCard) {
      intakeCard.classList.add("is-highlighted");
      window.setTimeout(() => intakeCard.classList.remove("is-highlighted"), 2200);
    }

    window.setTimeout(() => {
      if (window.innerWidth > 920 && nameInput) nameInput.focus({ preventScroll: true });
    }, 650);
  });
}

const viewButtons = Array.from(document.querySelectorAll("[data-view]"));
const searchPanels = Array.from(document.querySelectorAll("[data-panel]"));

viewButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const view = button.dataset.view;
    viewButtons.forEach((item) => {
      const isActive = item === button;
      item.classList.toggle("is-active", isActive);
      item.setAttribute("aria-pressed", String(isActive));
    });

    searchPanels.forEach((panel) => {
      panel.classList.toggle("is-active", panel.dataset.panel === view);
    });
  });
});

const caseRef = document.getElementById("caseRef");

if (caseRef) {
  const code = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, "0");
  caseRef.textContent = `CR-${code}`;
}

const form = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");

if (form && formStatus) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!form.reportValidity()) return;

    const data = new FormData(form);
    const value = (key) => String(data.get(key) || "").trim();
    const details = value("details");
    const lines = [
      "Confidential removal request",
      "",
      `Case: ${caseRef ? caseRef.textContent : "New"}`,
      `Name: ${value("name")}`,
      `Reply to: ${value("contact")}`,
      `Platform(s): ${value("platforms")}`,
      "Links:",
      value("links")
    ];

    if (details) {
      lines.push("", `Context: ${details}`);
    }

    if (value("consent")) {
      lines.push("", "Lawful-basis confirmation: Yes", "Terms and Privacy Policy consent: Yes");
    }

    const message = lines.join("\n");

    if (waNumber) {
      window.open(
        `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`,
        "_blank",
        "noopener,noreferrer"
      );
      formStatus.textContent = "Opening WhatsApp with your request. If it does not open, use a direct channel on the left.";
    } else if (CONTACT.email) {
      window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent("Confidential removal request")}&body=${encodeURIComponent(message)}`;
      formStatus.textContent = "Opening your email app with the request.";
    } else {
      formStatus.textContent = "Contact channels are being set up. Please try again shortly.";
    }
  });
}

if (cursorGlow && window.matchMedia("(pointer: fine)").matches && !prefersReducedMotion) {
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let hasMoved = false;

  window.addEventListener("pointermove", (event) => {
    targetX = event.clientX;
    targetY = event.clientY;
    if (!hasMoved) {
      currentX = targetX;
      currentY = targetY;
      hasMoved = true;
      cursorGlow.classList.add("is-visible");
    }
  });

  const renderGlow = () => {
    currentX += (targetX - currentX) * 0.09;
    currentY += (targetY - currentY) * 0.09;
    cursorGlow.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
    requestAnimationFrame(renderGlow);
  };

  requestAnimationFrame(renderGlow);
}

if (!prefersReducedMotion && window.matchMedia("(pointer: fine)").matches) {
  document.querySelectorAll(".magnetic").forEach((element) => {
    element.addEventListener("pointermove", (event) => {
      const rect = element.getBoundingClientRect();
      const offsetX = event.clientX - rect.left - rect.width / 2;
      const offsetY = event.clientY - rect.top - rect.height / 2;
      element.style.transform = `translate(${offsetX * 0.12}px, ${offsetY * 0.16}px)`;
    });

    element.addEventListener("pointerleave", () => {
      element.style.transform = "";
    });
  });
}

const year = document.getElementById("year");

if (year) {
  year.textContent = new Date().getFullYear();
}
