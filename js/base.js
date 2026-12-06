const CONTACT = {
  whatsapp: "",
  telegram: "",
  email: "support@crestlineorm.com"
};

const SOCIAL = {
  facebook: "",
  instagram: "",
  youtube: "",
  x: ""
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

const socialProfiles = [
  {
    key: "facebook",
    label: "Facebook",
    icon: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.6 22v-8.1h2.7l.4-3.1h-3.1V8.8c0-.9.3-1.5 1.6-1.5h1.7V4.5c-.3 0-1.3-.1-2.4-.1-2.4 0-4.1 1.5-4.1 4.2v2.2H7.6v3.1h2.8V22h3.2Z"/></svg>`
  },
  {
    key: "instagram",
    label: "Instagram",
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>`
  },
  {
    key: "youtube",
    label: "YouTube",
    icon: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4a2.5 2.5 0 0 0-1.8 1.8A26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15.2V8.8l5.2 3.2L10 15.2Z"/></svg>`
  },
  {
    key: "x",
    label: "X",
    icon: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.9 3H22l-7.6 8.7L23.3 21h-6.9l-5.4-6.9L4.8 21H1.7l8.1-9.3L1 3h7.1l4.9 6.3L18.9 3Zm-1.2 16h1.9L7.2 4.9H5.2L17.7 19Z"/></svg>`
  }
];

const footerContainer = document.querySelector(".site-footer .container");
const footerBottom = footerContainer?.querySelector(".footer-bottom");

if (footerContainer && footerBottom && !footerContainer.querySelector(".footer-social")) {
  const social = document.createElement("div");
  social.className = "footer-social";
  social.setAttribute("aria-label", "Social profiles");

  socialProfiles.forEach((profile) => {
    const url = SOCIAL[profile.key];
    const link = document.createElement("a");
    link.className = "social-link";
    link.dataset.social = profile.key;
    link.href = url || "#";
    link.innerHTML = profile.icon;
    link.setAttribute("aria-label", url ? profile.label : `${profile.label} profile link coming soon`);
    link.title = url ? profile.label : "Profile link coming soon";
    if (url) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    } else {
      link.setAttribute("aria-disabled", "true");
      link.addEventListener("click", (event) => event.preventDefault());
    }
    social.append(link);
  });

  footerBottom.insertBefore(social, footerBottom.querySelector(".footer-copyright"));
}
