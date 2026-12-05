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
