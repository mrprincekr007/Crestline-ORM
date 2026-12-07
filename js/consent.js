(() => {
  const STORAGE_KEY = "crestline-analytics-consent";
  const GA_ID = window.CRESTLINE_GA_ID || "G-BMK0X0NL1C";
  const CONSENT_DENIED = {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
  };
  const CONSENT_GRANTED = {
    ...CONSENT_DENIED,
    analytics_storage: "granted",
  };

  function readChoice() {
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      return value === "granted" || value === "denied" ? value : "";
    } catch {
      return "";
    }
  }

  function saveChoice(value) {
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // Local storage can be unavailable in private browsing.
    }
  }

  function updateConsent(value) {
    if (typeof window.gtag !== "function") return;
    window.gtag("consent", "update", value === "granted" ? CONSENT_GRANTED : CONSENT_DENIED);
  }

  function deleteAnalyticsCookies() {
    const names = document.cookie
      .split(";")
      .map((entry) => entry.trim().split("=")[0])
      .filter((name) => name === "_ga" || name.startsWith("_ga_"));

    for (const name of names) {
      document.cookie = `${name}=; Max-Age=0; path=/; SameSite=Lax`;
      document.cookie = `${name}=; Max-Age=0; path=/; domain=.crestlineorm.com; SameSite=Lax`;
    }
  }

  function loadAnalytics() {
    if (window.__crestlineGaLoaded || typeof window.gtag !== "function") return;
    window.__crestlineGaLoaded = true;

    updateConsent("granted");

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
    document.head.appendChild(script);

    window.gtag("js", new Date());
    window.gtag("config", GA_ID, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
  }

  function applyChoice(value) {
    if (value === "granted") {
      loadAnalytics();
    } else {
      updateConsent("denied");
      deleteAnalyticsCookies();
    }
  }

  const banner = document.createElement("div");
  banner.className = "cookie-consent";
  banner.id = "cookieConsent";
  banner.setAttribute("role", "region");
  banner.setAttribute("aria-label", "Cookie consent");
  banner.hidden = true;
  banner.innerHTML = `
    <div class="cookie-consent-inner">
      <div class="cookie-consent-copy">
        <strong>Privacy preferences</strong>
        <p>We use optional Google Analytics to understand how visitors use this site. It loads only with your consent. No advertising or cross-site tracking. Read the <a href="cookie-policy.html">Cookie Policy</a>.</p>
      </div>
      <div class="cookie-consent-actions">
        <button type="button" class="btn btn-outline btn-sm" data-consent="denied">Decline</button>
        <button type="button" class="btn btn-primary btn-sm" data-consent="granted">Allow</button>
      </div>
    </div>
  `;
  document.body.appendChild(banner);

  const choice = readChoice();
  if (choice) {
    applyChoice(choice);
  } else {
    banner.hidden = false;
  }

  banner.addEventListener("click", (event) => {
    const button = event.target.closest("[data-consent]");
    if (!button) return;
    const value = button.dataset.consent;
    saveChoice(value);
    applyChoice(value);
    banner.hidden = true;
  });

  const legalLinks = document.querySelector(".footer-legal-links");
  if (legalLinks && !legalLinks.querySelector(".footer-consent-link")) {
    const settings = document.createElement("button");
    settings.type = "button";
    settings.className = "footer-consent-link";
    settings.textContent = "Cookie settings";
    settings.addEventListener("click", () => {
      banner.hidden = false;
    });
    legalLinks.append(settings);
  }
})();
