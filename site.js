const STORAGE_KEY = "skyhawkLeasingAircraft";

function getAircraft() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return window.DEFAULT_AIRCRAFT || [];
  try {
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : (window.DEFAULT_AIRCRAFT || []);
  } catch (error) {
    console.warn("Could not parse saved aircraft data.", error);
    return window.DEFAULT_AIRCRAFT || [];
  }
}

function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function renderFleet(filter = "all") {
  const fleetGrid = document.getElementById("fleet-grid");
  if (!fleetGrid) return;

  const aircraft = getAircraft();
  const visibleAircraft = aircraft.filter((plane) => {
    if (filter === "all") return true;
    if (filter === "Available") return plane.status === "Available";
    return plane.category === filter;
  });

  document.getElementById("aircraft-count").textContent = aircraft.length;
  document.getElementById("fleet-heading").textContent =
    `${aircraft.length} Cessna 172S aircraft currently available for lease.`;

  if (visibleAircraft.length === 0) {
    fleetGrid.innerHTML = `<div class="empty-state">No aircraft match this filter.</div>`;
    return;
  }

  fleetGrid.innerHTML = visibleAircraft.map((plane, index) => {
    const imageStyle = plane.image
      ? `style="background-image: linear-gradient(rgba(16,42,67,0.16), rgba(16,42,67,0.16)), url('${escapeHtml(plane.image)}')"`
      : "";

    return `
      <article class="aircraft-card">
        <div class="photo-slot photo-${(index % 4) + 1}" ${imageStyle}>
          ${plane.image ? "" : "<span>Add aircraft photo in admin</span>"}
        </div>
        <div class="aircraft-body">
          <div class="aircraft-topline">
            <p>${escapeHtml(plane.category)}</p>
            <span>${escapeHtml(plane.status)}</span>
          </div>
          <h3>${escapeHtml(plane.tailNumber)}</h3>
          <p class="aircraft-summary">${escapeHtml(plane.summary)}</p>
          <dl>
            <div><dt>Year</dt><dd>${escapeHtml(plane.year)}</dd></div>
            <div><dt>Model</dt><dd>${escapeHtml(plane.model)}</dd></div>
            <div><dt>Panel</dt><dd>${escapeHtml(plane.panel)}</dd></div>
            <div><dt>Time</dt><dd>${escapeHtml(plane.totalTime)} / ${escapeHtml(plane.engineTime)}</dd></div>
            <div><dt>Lease</dt><dd>${escapeHtml(plane.lease)}</dd></div>
          </dl>
          <a href="#contact" class="text-link">Request terms for ${escapeHtml(plane.tailNumber)} →</a>
        </div>
      </article>
    `;
  }).join("");
}

document.addEventListener("DOMContentLoaded", () => {
  renderFleet();

  document.querySelectorAll("[data-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      renderFleet(button.dataset.filter);
    });
  });
});