// --- Load JSON ---
async function loadCars(url) {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load: " + url);
  return await res.json();
}

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (m) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#039;" }[m]
  ));
}

function inr(num) {
  const n = Number(num);
  if (!Number.isFinite(n)) return String(num ?? "—");
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
}

function safeMainImage(car) {
  if (Array.isArray(car.images) && car.images.length) return car.images[0];
  return "assets/img/logo.jpeg";
}

function fillMakes(select, cars) {
  const makes = Array.from(new Set(cars.map(c => (c.make || "").trim()).filter(Boolean))).sort();
  select.innerHTML =
    `<option value="">All makes</option>` +
    makes.map(m => `<option value="${esc(m)}">${esc(m)}</option>`).join("");
}

function filterCars(cars, q, make) {
  const query = (q || "").toLowerCase().trim();
  const mf = (make || "").toLowerCase().trim();
  return cars.filter(c => {
    const blob = `${c.year} ${c.make} ${c.model} ${c.fuel} ${c.transmission} ${c.description} ${c.owner}`.toLowerCase();
    return (!query || blob.includes(query)) && (!mf || (c.make || "").toLowerCase() === mf);
  });
}

/* =======================
   Gallery modal (WORKING)
   ======================= */
function ensureModal() {
  if (document.getElementById("galleryModal")) return;

  const modal = document.createElement("div");
  modal.id = "galleryModal";
  modal.className = "modal";
  modal.innerHTML = `
    <div class="modalBox">
      <div class="modalHeader">
        <b id="gTitle">Car Photos</b>
        <button class="x" type="button" id="gClose">Close ✕</button>
      </div>

      <div class="modalContent">
        <div>
          <div class="viewer">
            <img id="gMain" src="" alt="Car image">
          </div>
          <div class="thumbs" id="gThumbs"></div>
        </div>

        <div class="modalSide">
          <div class="modalPrice" id="gPrice"></div>
          <div class="modalDesc" id="gDesc"></div>
          <div class="meta" id="gMeta" style="margin-top:12px"></div>
          <div class="modalTip">Tip: Tap thumbnails to view more images.</div>
        </div>
      </div>
    </div>
  `;

  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeGallery();
  });

  modal.querySelector("#gClose").addEventListener("click", closeGallery);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeGallery();
  });

  document.body.appendChild(modal);
}

function setMainImage(src) {
  const main = document.getElementById("gMain");
  main.src = src;
}

function openGallery(btn) {
  ensureModal();

  const raw = btn.getAttribute("data-car");
  const car = JSON.parse(decodeURIComponent(raw));

  const title = `${car.year || ""} ${car.make || ""} ${car.model || ""}`.replace(/\s+/g, " ").trim();
  document.getElementById("gTitle").textContent = title || "Car Photos";
  document.getElementById("gPrice").textContent = `Price: ${inr(car.price)}`;
  document.getElementById("gDesc").textContent = car.description || "";

  const meta = [];
  if (car.km) meta.push(`${Number(car.km).toLocaleString("en-IN")} km`);
  if (car.fuel) meta.push(car.fuel);
  if (car.transmission) meta.push(car.transmission);
  if (car.owner) meta.push(car.owner);
  document.getElementById("gMeta").innerHTML = meta.map(x => `<span class="chip">${esc(x)}</span>`).join("");

  const imgs = Array.isArray(car.images) ? car.images : [];
  setMainImage(imgs.length ? imgs[0] : safeMainImage(car));

  const thumbs = document.getElementById("gThumbs");
  thumbs.innerHTML = imgs.map((src, idx) => `
    <button class="thumb" type="button" data-src="${esc(src)}">
      <img loading="lazy" src="${esc(src)}" alt="thumb ${idx + 1}">
    </button>
  `).join("");

  thumbs.querySelectorAll(".thumb").forEach(t => {
    t.addEventListener("click", () => setMainImage(t.getAttribute("data-src")));
  });

  document.getElementById("galleryModal").classList.add("show");
  document.body.style.overflow = "hidden";
}

function closeGallery() {
  const modal = document.getElementById("galleryModal");
  if (!modal) return;
  modal.classList.remove("show");
  document.body.style.overflow = "";
}

/* IMPORTANT: make gallery functions global so onclick works */
window.openGallery = openGallery;
window.closeGallery = closeGallery;
window.setMainImage = setMainImage;

/* =======================
   Cards + init
   ======================= */
function card(car, status) {
  const title = `${car.year || ""} ${car.make || ""} ${car.model || ""}`.replace(/\s+/g, " ").trim();
  const img = safeMainImage(car);
  const photosCount = Array.isArray(car.images) ? car.images.length : 0;

  const km = car.km ? `${Number(car.km).toLocaleString("en-IN")} km` : "—";
  const fuel = car.fuel || "—";
  const gear = car.transmission || "—";
  const owner = car.owner || "";

  const payload = encodeURIComponent(JSON.stringify(car));

  return `
    <article class="carCard">
      <div class="carMedia">
        <img class="carImg" loading="lazy" src="${esc(img)}" alt="${esc(title)}">
      </div>

      <div class="carBody">
        <h3 class="carTitle">${esc(title)}</h3>

        <div class="meta">
          <span class="chip">${esc(km)}</span>
          <span class="chip">${esc(fuel)}</span>
          <span class="chip">${esc(gear)}</span>
          ${owner ? `<span class="chip">${esc(owner)}</span>` : ``}
        </div>

        <div class="desc">${esc(car.description || "")}</div>

        <div class="priceRow">
          <b class="price">${inr(car.price)}</b>
          <span class="status ${status}">${status === "sold" ? "SOLD" : "AVAILABLE"}</span>
        </div>

        <div class="cardActions">
          <button class="btn photos" type="button" data-car="${payload}" onclick="openGallery(this)">
            View Photos (${photosCount || "More"})
          </button>
          <a class="btn enquire" href="enquiry.html">Enquire</a>
        </div>
      </div>
    </article>
  `;
}

async function initCarsPage({ dataUrl, gridId, status }) {
  const grid = document.getElementById(gridId);
  const search = document.getElementById("search");
  const make = document.getElementById("make");

  const cars = await loadCars(dataUrl);
  fillMakes(make, cars);

  function render() {
    const list = filterCars(cars, search.value, make.value);
    grid.innerHTML = list.length
      ? list.map(c => card(c, status)).join("")
      : `<div class="emptyBox">No cars found.</div>`;
  }

  search.addEventListener("input", render);
  make.addEventListener("change", render);
  render();
}

/* IMPORTANT: make init global too */
window.initCarsPage = initCarsPage;
