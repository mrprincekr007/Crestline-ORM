const selectedPlatforms = document.getElementById("selectedPlatforms");
const selectedChips = document.getElementById("selectedChips");
const platformInput = document.getElementById("platforms");
const selected = new Set();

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
