(() => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const root = document.documentElement;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hasObserver = "IntersectionObserver" in window;
  root.classList.add("has-motion");

  const revealGroups = new WeakMap();

  document.querySelectorAll(".reveal").forEach((element) => {
    const parent = element.parentElement;
    const index = revealGroups.get(parent) || 0;
    revealGroups.set(parent, index + 1);
    element.style.setProperty("--reveal-delay", `${Math.min(index, 6) * 55}ms`);
  });

  const markTitleLit = (element) => {
    element.classList.add("is-lit");
  };

  const titleObserver = hasObserver
    ? new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            markTitleLit(entry.target);
            titleObserver.unobserve(entry.target);
          });
        },
        { threshold: 0.2, rootMargin: "0px 0px -6% 0px" }
      )
    : null;

  const splitTitle = (element) => {
    if (element.classList.contains("m-split")) return;

    let wordIndex = 0;
    const textNodes = [];
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);

    while (walker.nextNode()) textNodes.push(walker.currentNode);

    textNodes.forEach((node) => {
      if (!node.nodeValue || !node.nodeValue.trim()) return;

      const fragment = document.createDocumentFragment();

      node.nodeValue.split(/(\s+)/).forEach((part) => {
        if (!part) return;

        if (/^\s+$/.test(part)) {
          fragment.append(document.createTextNode(part));
          return;
        }

        const word = document.createElement("span");
        word.className = "m-word";
        word.textContent = part;
        word.style.setProperty("--word-index", String(Math.min(wordIndex, 9)));
        wordIndex += 1;
        fragment.append(word);
      });

      node.replaceWith(fragment);
    });

    element.classList.add("m-split");

    if (titleObserver) {
      titleObserver.observe(element);
    } else {
      markTitleLit(element);
    }
  };

  window.setTimeout(() => {
    document.querySelectorAll(".page-title.m-split:not(.is-lit)").forEach(markTitleLit);
  }, 2400);

  document.querySelectorAll(".page-title").forEach(splitTitle);

  const itemObserver = hasObserver
    ? new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-inview");
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
      )
    : null;

  const itemGroups = new WeakMap();

  const markItems = (selector) => {
    document.querySelectorAll(selector).forEach((element) => {
      if (element.classList.contains("m-item")) return;

      element.classList.add("m-item");

      const parent = element.parentElement;
      const index = itemGroups.get(parent) || 0;
      itemGroups.set(parent, index + 1);
      element.style.setProperty("--item-delay", `${Math.min(index, 5) * 55}ms`);

      if (itemObserver) {
        itemObserver.observe(element);
      } else {
        element.classList.add("is-inview");
      }
    });
  };

  markItems(".platform-service");
  markItems(".result");
  markItems(".faq-item");

  const replayItems = (items) => {
    if (!items.length || !Element.prototype.animate) return;

    items.forEach((item, index) => {
      item.animate(
        [
          { opacity: 0, translate: "0 18px", filter: "blur(4px)" },
          { opacity: 1, translate: "0 0", filter: "blur(0)" }
        ],
        {
          duration: 620,
          delay: Math.min(index, 8) * 40,
          easing: "cubic-bezier(0.16, 1, 0.3, 1)",
          fill: "backwards"
        }
      );
    });
  };

  document.addEventListener("click", (event) => {
    const filter = event.target.closest(".service-filter");

    if (filter) {
      requestAnimationFrame(() => {
        const cards = [...document.querySelectorAll(".platform-service")].filter(
          (card) => !card.classList.contains("is-hidden")
        );
        replayItems(cards);
      });
    }

    const view = event.target.closest("[data-view]");

    if (view) {
      requestAnimationFrame(() => {
        const activePanel = document.querySelector(".search-panel.is-active");
        if (activePanel) replayItems([...activePanel.querySelectorAll(".result")]);
      });
    }
  });

  if (finePointer) {
    const tiltTargets = document.querySelectorAll(
      ".bt-power-tile, .bt-route-card, .bt-trust-card, .platform-service, .outcome-card, .legal-card, .process-step"
    );

    tiltTargets.forEach((element) => {
      element.classList.add("m-tilt");

      let frame = 0;
      let x = 0;
      let y = 0;

      const applyTilt = () => {
        frame = 0;
        element.style.setProperty("--tilt-y", `${(x * 2.6).toFixed(2)}deg`);
        element.style.setProperty("--tilt-x", `${(-y * 2.6).toFixed(2)}deg`);
      };

      const resetTilt = () => {
        if (frame) {
          cancelAnimationFrame(frame);
          frame = 0;
        }
        x = 0;
        y = 0;
        element.classList.remove("is-tilting");
        element.style.setProperty("--tilt-x", "0deg");
        element.style.setProperty("--tilt-y", "0deg");
      };

      element.addEventListener(
        "pointermove",
        (event) => {
          const rect = element.getBoundingClientRect();
          x = (event.clientX - rect.left) / rect.width - 0.5;
          y = (event.clientY - rect.top) / rect.height - 0.5;
          element.classList.add("is-tilting");
          if (!frame) frame = requestAnimationFrame(applyTilt);
        },
        { passive: true }
      );

      element.addEventListener("pointerleave", resetTilt);
      element.addEventListener("pointercancel", resetTilt);
    });

    const parallaxContainers = [document.querySelector(".bt-hero"), ...document.querySelectorAll(".page-hero")].filter(Boolean);

    parallaxContainers.forEach((container) => {
      let targetX = 0;
      let targetY = 0;
      let currentX = 0;
      let currentY = 0;
      let frame = 0;

      const render = () => {
        frame = 0;
        currentX += (targetX - currentX) * 0.1;
        currentY += (targetY - currentY) * 0.1;
        container.style.setProperty("--mx", currentX.toFixed(3));
        container.style.setProperty("--my", currentY.toFixed(3));

        if (Math.abs(targetX - currentX) > 0.001 || Math.abs(targetY - currentY) > 0.001) {
          frame = requestAnimationFrame(render);
        }
      };

      const kick = () => {
        if (!frame) frame = requestAnimationFrame(render);
      };

      container.addEventListener(
        "pointermove",
        (event) => {
          const rect = container.getBoundingClientRect();
          targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
          targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
          kick();
        },
        { passive: true }
      );

      container.addEventListener("pointerleave", () => {
        targetX = 0;
        targetY = 0;
        kick();
      });
    });
  }

  const header = document.getElementById("siteHeader");
  const nav = document.getElementById("primaryNav");

  if (header) {
    let lastY = window.scrollY;
    let ticking = false;

    const updateHeader = () => {
      ticking = false;
      const y = window.scrollY;
      const isMobile = window.innerWidth <= 920;

      if (isMobile || y < 120 || nav?.classList.contains("open") || header.contains(document.activeElement)) {
        header.classList.remove("is-hidden");
      } else if (y > lastY + 6 && y > 220) {
        header.classList.add("is-hidden");
      } else if (y < lastY - 6) {
        header.classList.remove("is-hidden");
      }

      lastY = y;
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(updateHeader);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateHeader);
    header.addEventListener("focusin", () => header.classList.remove("is-hidden"));
    window.addEventListener("pageshow", () => {
      header.classList.remove("is-hidden");
      lastY = window.scrollY;
    });
  }
})();
