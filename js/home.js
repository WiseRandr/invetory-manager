import Inventory from "./classes/inventory.js";
import createProduct from "./classes/create-product.js";
import { fetchProducts, fetchRate } from "./api.js";
import { importCount, lowStockLimit, shelfLifeDays } from "./config.js";
import { loadProducts, loadSales, saveProducts, saveSales } from "./storage.js";
import { addCell, formatMoney, setMessage } from "./ui.js";

// Elements
const message = document.getElementById("message");
const emptyInfo = document.getElementById("emptyInfo");
const searchInput = document.getElementById("searchInput");
const currencySelect = document.getElementById("currencySelect");
const productBody = document.querySelector("#productTable tbody");

const totalUnits = document.getElementById("totalUnits");
const totalValue = document.getElementById("totalValue");
const totalProducts = document.getElementById("totalProducts");
const totalAttention = document.getElementById("totalAttention");

const addBtn = document.getElementById("addBtn");
const addForm = document.getElementById("addForm");
const addDialog = document.getElementById("addDialog");
const nameInput = document.getElementById("nameInput");
const addMessage = document.getElementById("addMessage");
const priceInput = document.getElementById("priceInput");
const expiryInput = document.getElementById("expiryInput");
const categoryInput = document.getElementById("categoryInput");
const quantityInput = document.getElementById("quantityInput");

const importBtn = document.getElementById("importBtn");
const importForm = document.getElementById("importForm");
const importDialog = document.getElementById("importDialog");
const importSelect = document.getElementById("importSelect");
const importMessage = document.getElementById("importMessage");
const importSubmitBtn = document.getElementById("importSubmitBtn");

const stockForm = document.getElementById("stockForm");
const removeBtn = document.getElementById("removeBtn");
const amountInput = document.getElementById("amountInput");
const stockToggle = document.getElementById("stockToggle");
const productTitle = document.getElementById("productTitle");
const stockMessage = document.getElementById("stockMessage");
const productDialog = document.getElementById("productDialog");
const stockSubmitBtn = document.getElementById("stockSubmitBtn");
const productDetails = document.getElementById("productDetails");

const inventory = new Inventory();
let selectedProduct = null; // Product opened in the popup
let currency = "CAD"; // Prices are always saved in CAD
let rate = 1;
let messageTimer = null;

// Message at the bottom of the page, a success message hides itself after 4 seconds
function showMessage(text, type) {
  clearTimeout(messageTimer);
  setMessage(message, text, type);

  if (type === "success") {
    messageTimer = setTimeout(() => (message.hidden = true), 4000);
  }
}

// Returns the date as "YYYY-MM-DD", the same format as the date input
function getDateFromToday(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);

  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

// Rendering
function renderSummary() {
  const products = inventory.getProducts();
  const attentionCount = products.filter(
    (product) => product.getStatus(lowStockLimit) !== "In Stock",
  ).length;

  totalProducts.textContent = products.length;
  totalUnits.textContent = inventory.getTotalUnits();
  totalValue.textContent = formatMoney(inventory.getTotalValue() * rate, currency);
  totalAttention.textContent = attentionCount;
}

function createStatusBadge(product) {
  const status = product.getStatus(lowStockLimit);
  const badge = document.createElement("span");
  badge.textContent = status;
  badge.className = `badge badge--${status.toLowerCase().replaceAll(" ", "-")}`; // "Low Stock" -> "badge--low-stock"
  return badge;
}

function createManageButton(product) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "Manage";
  button.className = "btn btn--ghost btn--sm";
  button.setAttribute("aria-label", `Manage ${product.name}`);
  return button;
}

function createRow(product) {
  const row = document.createElement("tr");
  row.dataset.id = product.id;

  addCell(row, product.id, "muted");
  addCell(row, product.name, "table__name");
  addCell(row, product.category);
  addCell(row, product.quantity, "table__number");
  addCell(row, formatMoney(product.price * rate, currency), "table__number");
  addCell(row, product.expiryDate ?? "-");

  addCell(row, "").appendChild(createStatusBadge(product));
  addCell(row, "").appendChild(createManageButton(product));
  return row;
}

function renderProducts() {
  const products = inventory.search(searchInput.value);

  productBody.textContent = "";
  products.forEach((product) => productBody.appendChild(createRow(product)));

  emptyInfo.hidden = products.length > 0;
  renderSummary();
}

function addDetail(label, value) {
  const term = document.createElement("dt");
  const detail = document.createElement("dd");
  term.textContent = label;
  detail.append(value); // A text or an element, like the status badge
  productDetails.appendChild(term);
  productDetails.appendChild(detail);
}

function renderDetails(product) {
  productTitle.textContent = product.name;
  productDetails.textContent = "";

  addDetail("ID", product.id);
  addDetail("Category", product.category);
  addDetail("Price", formatMoney(product.price * rate, currency));
  addDetail("Quantity", product.quantity);
  addDetail("Stock value", formatMoney(product.getValue() * rate, currency));
  if (product.expiryDate) addDetail("Expiry date", product.expiryDate);
  addDetail("Status", createStatusBadge(product));
}

// API calls
async function importProducts() {
  const category = importSelect.value;
  const categoryName = importSelect.selectedOptions[0].textContent;

  setMessage(importMessage, "Loading...", "loading");
  importSubmitBtn.disabled = true;

  try {
    const items = await fetchProducts(category, importCount);
    const newItems = items.filter((item) => !inventory.hasName(item.title));

    newItems.forEach((item) => {
      // The API uses title and stock, our classes use name and quantity
      const product = createProduct({
        ...item,
        id: inventory.getNextId(),
        name: item.title,
        category: categoryName,
        quantity: item.stock,
        expiryDate: category === "groceries" ? getDateFromToday(shelfLifeDays) : null,
      });
      inventory.add(product);
    });

    saveProducts(inventory.getProducts());
    renderProducts();
    importDialog.close();

    const skippedCount = items.length - newItems.length;
    showMessage(
      `${newItems.length} products imported, ${skippedCount} already in the inventory.`,
      "success",
    );
  } catch (error) {
    console.error("import error:", error);
    const text = `Could not import the products (${error.message}). Check your connection and try again.`;

    // The popup can be closed while it's loading, then we show the error on the page
    if (importDialog.open) setMessage(importMessage, text, "error");
    else showMessage(text, "error");
  } finally {
    importSubmitBtn.disabled = false;
  }
}

async function changeCurrency() {
  const newCurrency = currencySelect.value;

  showMessage("Loading...", "loading");
  currencySelect.disabled = true;

  try {
    // No request needed for CAD, prices are already in CAD
    rate = newCurrency === "CAD" ? 1 : await fetchRate(newCurrency);
    currency = newCurrency;
    renderProducts();
    showMessage(`Values are now in ${currency}.`, "success");
  } catch (error) {
    console.error("currency error:", error);
    currencySelect.value = currency; // Go back to the currency that still works
    showMessage(
      `Could not load the exchange rate (${error.message}). Check your connection and try again.`,
      "error",
    );
  } finally {
    currencySelect.disabled = false;
  }
}

// Product actions
function sellProduct(product, amount) {
  const sales = loadSales();
  product.sell(amount);

  const sale = {
    name: product.name,
    quantity: amount,
    total: amount * product.price,
    date: new Date().toISOString(),
  };
  saveSales([...sales, sale]);
  showMessage(`Sold ${amount} x ${product.describe()}`, "success");
}

function restockProduct(product, amount) {
  product.restock(amount);
  showMessage(`Restocked ${amount} x ${product.describe()}`, "success");
}

function removeProduct(product) {
  inventory.remove(product.id);
  showMessage(`${product.name} removed.`, "success");
}

// Returns "sell" or "restock"
function getStockAction() {
  return stockForm.elements.stockAction.value;
}

function updateStockForm() {
  stockMessage.hidden = true;
  stockSubmitBtn.textContent = getStockAction() === "sell" ? "Record sale" : "Restock";
}

// Popups
addBtn.addEventListener("click", () => {
  addForm.reset();
  addMessage.hidden = true;
  addDialog.showModal();
});

importBtn.addEventListener("click", () => {
  // Keep the "Loading..." message if an import is still running
  if (!importSubmitBtn.disabled) importMessage.hidden = true;
  importDialog.showModal();
});

function openProductDialog(product) {
  selectedProduct = product;
  renderDetails(product);

  stockForm.reset();
  // Nothing left to sell, so we start on restock
  if (product.quantity === 0) stockForm.elements.stockAction.value = "restock";
  updateStockForm();

  productDialog.showModal();
}

document.querySelectorAll(".dialog__cancel").forEach((button) => {
  button.addEventListener("click", () => button.closest("dialog").close());
});

// Events
addForm.addEventListener("submit", (event) => {
  event.preventDefault(); // Without this the page reloads

  const name = nameInput.value.trim();
  const category = categoryInput.value.trim();

  if (!name || !category || !quantityInput.value || !priceInput.value) {
    setMessage(addMessage, "Please fill the name, category, quantity and price.", "error");
    return;
  }

  const product = createProduct({
    id: inventory.getNextId(),
    name,
    category,
    quantity: Number(quantityInput.value),
    price: Number(priceInput.value),
    expiryDate: expiryInput.value,
  });

  inventory.add(product);
  saveProducts(inventory.getProducts());
  renderProducts();
  addDialog.close();
  showMessage(`Added ${product.describe()}`, "success");
});

importForm.addEventListener("submit", (event) => {
  event.preventDefault();
  importProducts();
});

// Event delegation: the rows are created later, so we listen on the table body
productBody.addEventListener("click", (event) => {
  if (event.target.tagName !== "BUTTON") return;

  const row = event.target.closest("tr");
  openProductDialog(inventory.find(Number(row.dataset.id)));
});

stockToggle.addEventListener("change", updateStockForm);

// Hide the old error when we type a new quantity
amountInput.addEventListener("input", () => (stockMessage.hidden = true));

stockForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!amountInput.value) {
    setMessage(stockMessage, "Please enter a quantity.", "error");
    return;
  }

  const amount = Number(amountInput.value);

  try {
    // sell() and restock() throw an error when the quantity is not valid
    if (getStockAction() === "sell") sellProduct(selectedProduct, amount);
    else restockProduct(selectedProduct, amount);

    saveProducts(inventory.getProducts());
    renderProducts();
    productDialog.close();
  } catch (error) {
    setMessage(stockMessage, error.message, "error");
  }
});

removeBtn.addEventListener("click", () => {
  if (!confirm(`Remove ${selectedProduct.name} from the inventory?`)) return;

  removeProduct(selectedProduct);
  saveProducts(inventory.getProducts());
  renderProducts();
  productDialog.close();
});

searchInput.addEventListener("input", renderProducts);

searchInput.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;

  searchInput.value = "";
  renderProducts();
});

currencySelect.addEventListener("change", changeCurrency);

// Start
try {
  // JSON only keeps the data, so we create the class objects again to get the methods back
  loadProducts().forEach((data) => inventory.add(createProduct(data)));
} catch (error) {
  showMessage(error.message, "error");
}

renderProducts();
