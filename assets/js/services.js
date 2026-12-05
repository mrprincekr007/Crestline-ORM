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
      window.location.href = `contact.html?platforms=${encodeURIComponent(platforms)}`;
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
