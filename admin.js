const STORAGE_KEY = "skyhawkLeasingAircraft";
let currentPhotos = [];

function getAircraft() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return structuredClone(window.DEFAULT_AIRCRAFT || []);
  try {
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : structuredClone(window.DEFAULT_AIRCRAFT || []);
  } catch {
    return structuredClone(window.DEFAULT_AIRCRAFT || []);
  }
}

function saveAircraftList(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function clearForm() {
  document.getElementById("plane-id").value = "";
  document.getElementById("tail-number").value = "";
  document.getElementById("status").value = "Available";
  document.getElementById("category").value = "Glass Panel";
  document.getElementById("year").value = "";
  document.getElementById("model").value = "Cessna 172S Skyhawk";
  document.getElementById("panel").value = "";
  document.getElementById("total-time").value = "";
  document.getElementById("engine-time").value = "";
  document.getElementById("lease").value = "Monthly minimum + hourly overage";
  document.getElementById("summary").value = "";
  document.getElementById("image-path").value = "";
  document.getElementById("photo-upload").value = "";
  currentPhotos = [];
  renderPhotoPreview();
}

function loadPlaneToForm(id) {
  const aircraft = getAircraft();
  const plane = aircraft.find((item) => item.id === id);
  if (!plane) return;

  document.getElementById("plane-id").value = plane.id;
  document.getElementById("tail-number").value = plane.tailNumber || "";
  document.getElementById("status").value = plane.status || "Available";
  document.getElementById("category").value = plane.category || "Glass Panel";
  document.getElementById("year").value = plane.year || "";
  document.getElementById("model").value = plane.model || "Cessna 172S Skyhawk";
  document.getElementById("panel").value = plane.panel || "";
  document.getElementById("total-time").value = plane.totalTime || "";
  document.getElementById("engine-time").value = plane.engineTime || "";
  document.getElementById("lease").value = plane.lease || "";
  document.getElementById("summary").value = plane.summary || "";
  document.getElementById("image-path").value = plane.image || "";
  currentPhotos = Array.isArray(plane.photos) ? [...plane.photos] : [];
  renderPhotoPreview();
}

function getPlaneFromForm() {
  const tailNumber = document.getElementById("tail-number").value.trim().toUpperCase();
  const existingId = document.getElementById("plane-id").value;
  const imagePath = document.getElementById("image-path").value.trim();
  const firstUploadedPhoto = currentPhotos[0] || "";

  return {
    id: existingId || slugify(tailNumber || crypto.randomUUID()),
    tailNumber,
    status: document.getElementById("status").value,
    category: document.getElementById("category").value,
    year: document.getElementById("year").value.trim(),
    model: document.getElementById("model").value.trim(),
    panel: document.getElementById("panel").value.trim(),
    totalTime: document.getElementById("total-time").value.trim(),
    engineTime: document.getElementById("engine-time").value.trim(),
    lease: document.getElementById("lease").value.trim(),
    summary: document.getElementById("summary").value.trim(),
    image: imagePath || firstUploadedPhoto,
    photos: currentPhotos
  };
}

function renderAdminList() {
  const aircraft = getAircraft();
  const list = document.getElementById("admin-aircraft-list");

  if (aircraft.length === 0) {
    list.innerHTML = `<p class="muted">No aircraft saved yet.</p>`;
    return;
  }

  list.innerHTML = aircraft.map((plane) => `
    <button type="button" class="admin-aircraft-item" data-id="${escapeHtml(plane.id)}">
      <strong>${escapeHtml(plane.tailNumber)}</strong>
      <span>${escapeHtml(plane.year)} ${escapeHtml(plane.model)}</span>
      <small>${escapeHtml(plane.totalTime)} / ${escapeHtml(plane.engineTime)}</small>
    </button>
  `).join("");

  document.querySelectorAll(".admin-aircraft-item").forEach((button) => {
    button.addEventListener("click", () => loadPlaneToForm(button.dataset.id));
  });
}

function renderPhotoPreview() {
  const container = document.getElementById("photo-preview-list");

  if (!currentPhotos.length) {
    container.innerHTML = `<p class="helper-text">No uploaded browser photos saved for this aircraft yet.</p>`;
    return;
  }

  container.innerHTML = currentPhotos.map((photo, index) => `
    <div class="photo-preview">
      <img src="${photo}" alt="Aircraft photo ${index + 1}" />
      <button type="button" data-remove-photo="${index}">Remove</button>
      ${index === 0 ? "<span>Main uploaded photo</span>" : ""}
    </div>
  `).join("");

  document.querySelectorAll("[data-remove-photo]").forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.removePhoto);
      currentPhotos.splice(index, 1);
      renderPhotoPreview();
    });
  });
}

function resizeImage(file, maxWidth = 1400, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const img = new Image();

      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);

        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        resolve(canvas.toDataURL("image/jpeg", quality));
      };

      img.onerror = reject;
      img.src = reader.result;
    };

    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderAdminList();
  clearForm();

  document.getElementById("photo-upload").addEventListener("change", async (event) => {
    const files = Array.from(event.target.files || []);
    for (const file of files) {
      try {
        const resized = await resizeImage(file);
        currentPhotos.push(resized);
      } catch (error) {
        alert(`Could not read ${file.name}`);
      }
    }
    renderPhotoPreview();
  });

  document.getElementById("aircraft-form").addEventListener("submit", (event) => {
    event.preventDefault();

    const plane = getPlaneFromForm();
    if (!plane.tailNumber) {
      alert("Please enter a tail number.");
      return;
    }

    const aircraft = getAircraft();
    const existingIndex = aircraft.findIndex((item) => item.id === plane.id);

    if (existingIndex >= 0) {
      aircraft[existingIndex] = plane;
    } else {
      aircraft.push(plane);
    }

    saveAircraftList(aircraft);
    renderAdminList();
    loadPlaneToForm(plane.id);
    alert(`${plane.tailNumber} saved. Go back to the website and refresh to see it.`);
  });

  document.getElementById("new-plane").addEventListener("click", clearForm);

  document.getElementById("delete-plane").addEventListener("click", () => {
    const id = document.getElementById("plane-id").value;
    if (!id) {
      alert("Select an aircraft first.");
      return;
    }

    const plane = getAircraft().find((item) => item.id === id);
    if (!confirm(`Delete ${plane?.tailNumber || "this aircraft"}?`)) return;

    const updated = getAircraft().filter((item) => item.id !== id);
    saveAircraftList(updated);
    clearForm();
    renderAdminList();
  });

  document.getElementById("export-json").addEventListener("click", () => {
    document.getElementById("json-output").value = JSON.stringify(getAircraft(), null, 2);
  });

  document.getElementById("reset-default").addEventListener("click", () => {
    if (!confirm("Reset all browser-saved aircraft data to the default N36JR and N745B inventory?")) return;
    localStorage.removeItem(STORAGE_KEY);
    clearForm();
    renderAdminList();
  });
});