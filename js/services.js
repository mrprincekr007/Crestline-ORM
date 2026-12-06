const serviceFilterButtons = Array.from(document.querySelectorAll(".service-filter"));
const serviceCards = Array.from(document.querySelectorAll(".platform-service"));
const serviceCountLabel = document.getElementById("serviceCount");

const applyServiceFilter = (filter) => {
  let visible = 0;

  serviceCards.forEach((card) => {
    const show = filter === "all" || card.dataset.servicePlatform === filter;
    card.classList.toggle("is-hidden", !show);
    if (show) visible += 1;
  });

  serviceFilterButtons.forEach((button) => {
    const isActive = button.dataset.serviceFilter === filter;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  if (serviceCountLabel) {
    serviceCountLabel.textContent = `Showing ${visible} service${visible === 1 ? "" : "s"}`;
  }
};

serviceFilterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    applyServiceFilter(button.dataset.serviceFilter);
  });
});
