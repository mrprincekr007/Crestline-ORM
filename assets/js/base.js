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
