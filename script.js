const DATA_URL = "data.json";
const RECORDS_KEY = "kisanbazar-added-records";
const FAVOURITES_KEY = "kisanbazar-favourites";

const recordGrid = document.querySelector("#recordGrid");
const searchInput = document.querySelector("#searchInput");
const categoryFilter = document.querySelector("#categoryFilter");
const sortSelect = document.querySelector("#sortSelect");
const visibleCount = document.querySelector("#visibleCount");
const averagePrice = document.querySelector("#averagePrice");
const favouriteCount = document.querySelector("#favouriteCount");
const statusMessage = document.querySelector("#statusMessage");
const emptyMessage = document.querySelector("#emptyMessage");
const recordForm = document.querySelector("#recordForm");
const formStatus = document.querySelector("#formStatus");

let records = [];
const savedFavourites = readStorage(FAVOURITES_KEY, []);
let favourites = new Set(Array.isArray(savedFavourites) ? savedFavourites.map(String) : []);

function readStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    showStatus("Browser storage is unavailable. Changes may not persist.");
    return false;
  }
}

function showStatus(message) {
  statusMessage.textContent = message;
  statusMessage.hidden = !message;
}

function cleanText(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function populateCategories() {
  const categories = [...new Set(records.map(record => record.category))].sort();
  categoryFilter.innerHTML = '<option value="all">All categories</option>' +
    categories.map(category => `<option value="${cleanText(category)}">${cleanText(category)}</option>`).join("");
}

function getVisibleRecords() {
  const query = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;
  const direction = sortSelect.value === "high" ? -1 : 1;

  return records
    .filter(record => {
      const searchable = [record.name, record.farmer, record.ward, record.category, record.availability]
        .join(" ").toLowerCase();
      return searchable.includes(query) && (category === "all" || record.category === category);
    })
    .sort((first, second) => direction * (Number(first.priceNPR) - Number(second.priceNPR)));
}

function makeCard(record) {
  const isFavourite = favourites.has(String(record.id));
  return `
    <article class="record-card">
      <header>
        <div class="record-emoji" role="img" aria-label="${cleanText(record.name)}">${cleanText(record.emoji || "🌱")}</div>
        <div>
          <h3>${cleanText(record.name)}</h3>
          <p class="meta">Seller: ${cleanText(record.farmer)}</p>
          <p class="meta">${cleanText(record.ward)}</p>
        </div>
      </header>
      <div class="details">
        <div class="detail"><span>Category</span><strong>${cleanText(record.category)}</strong></div>
        <div class="detail"><span>Price</span><strong>Rs. ${Number(record.priceNPR).toLocaleString("en-NP")} / ${cleanText(record.unit)}</strong></div>
        <div class="detail"><span>Availability</span><strong>${cleanText(record.availability)}</strong></div>
        <div class="detail"><span>Date checked</span><strong>${cleanText(record.checkedDate)}</strong></div>
      </div>
      <footer>
        <span class="status-pill">${cleanText(record.category)}</span>
        <button class="favourite-button" type="button" data-favourite="${cleanText(record.id)}" aria-pressed="${isFavourite}">
          ${isFavourite ? "★ Saved" : "☆ Save"}
        </button>
      </footer>
    </article>`;
}

function render() {
  const visible = getVisibleRecords();
  recordGrid.innerHTML = visible.map(makeCard).join("");
  emptyMessage.hidden = visible.length > 0;
  const average = visible.reduce((total, record) => total + Number(record.priceNPR), 0) /
    (visible.length || 1);
  visibleCount.textContent = `${visible.length} of ${records.length}`;
  averagePrice.textContent = visible.length ? `Rs. ${average.toFixed(2)}` : "Rs. 0";
  favouriteCount.textContent = String(favourites.size);
}

function saveFavourite(id) {
  if (favourites.has(id)) favourites.delete(id);
  else favourites.add(id);
  writeStorage(FAVOURITES_KEY, [...favourites]);
  render();
}

recordGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-favourite]");
  if (!button) return;
  saveFavourite(button.dataset.favourite);
});

[searchInput, categoryFilter, sortSelect].forEach(control => {
  control.addEventListener("input", render);
  control.addEventListener("change", render);
});

function setError(fieldName, message) {
  const input = recordForm.elements[fieldName];
  const error = document.querySelector(`#${fieldName}Error`);
  if (error) error.textContent = message;
  if (input) input.classList.toggle("invalid", Boolean(message));
}

function validateForm(formData) {
  const values = Object.fromEntries(formData.entries());
  const rules = [
    ["name", values.name.trim() ? "" : "Enter a product name."],
    ["farmer", values.farmer.trim() ? "" : "Enter a farmer or public stall name."],
    ["ward", values.ward.trim() ? "" : "Enter a location or ward."],
    ["category", values.category ? "" : "Choose a category."],
    ["price", Number(values.price) > 0 && Number(values.price) <= 1000000 ? "" : "Enter a price greater than 0 and at most 1,000,000."],
    ["unit", values.unit ? "" : "Choose a unit."],
    ["availability", values.availability ? "" : "Choose availability."],
    ["checkedDate", values.checkedDate && values.checkedDate <= new Date().toISOString().slice(0, 10) ? "" : "Choose today or an earlier date."],
    ["source", values.source.trim() ? "" : "Describe how you checked this record."]
  ];
  rules.forEach(([field, message]) => setError(field, message));
  return { valid: rules.every(([, message]) => !message), values };
}

recordForm.addEventListener("input", event => {
  const error = document.querySelector(`#${event.target.name}Error`);
  if (error) {
    error.textContent = "";
    event.target.classList.remove("invalid");
  }
});

recordForm.addEventListener("submit", event => {
  event.preventDefault();
  const result = validateForm(new FormData(recordForm));
  if (!result.valid) {
    formStatus.textContent = "Please correct the highlighted fields.";
    const firstInvalid = recordForm.querySelector(".invalid");
    if (firstInvalid) firstInvalid.focus();
    return;
  }

  const value = result.values;
  const newRecord = {
    id: `local-${Date.now()}`,
    name: value.name.trim(),
    farmer: value.farmer.trim(),
    ward: value.ward.trim(),
    category: value.category,
    priceNPR: Number(value.price),
    unit: value.unit,
    availability: value.availability,
    checkedDate: value.checkedDate,
    source: value.source.trim(),
    emoji: ({ Vegetables: "🥬", Fruits: "🍎", Grains: "🌾", Dairy: "🥛", Other: "🌱" })[value.category]
  };

  records.push(newRecord);
  const savedRecords = readStorage(RECORDS_KEY, []);
  const addedRecords = Array.isArray(savedRecords) ? savedRecords : [];
  addedRecords.push(newRecord);
  writeStorage(RECORDS_KEY, addedRecords);
  populateCategories();
  render();
  recordForm.reset();
  formStatus.textContent = "Record added on this device. Remember to include its source in sources.md.";
  document.querySelector("#records").scrollIntoView({ behavior: "smooth" });
});

async function loadRecords() {
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data.records)) throw new Error("The JSON file does not contain a records array.");

    const starterRecords = data.records;
    const savedRecords = readStorage(RECORDS_KEY, []);
    const addedRecords = Array.isArray(savedRecords) ? savedRecords : [];
    records = [...starterRecords, ...addedRecords];
    showStatus(data.notice || `Loaded ${starterRecords.length} records from data.json.`);
    populateCategories();
    render();
  } catch (error) {
    console.error("Could not load data.json:", error);
    const savedRecords = readStorage(RECORDS_KEY, []);
    records = Array.isArray(savedRecords) ? savedRecords : [];
    populateCategories();
    render();
    showStatus("We couldn't load data.json. Run this site through a local web server (not by opening the HTML file directly), and check that data.json is in the same folder.");
  }
}

loadRecords();
