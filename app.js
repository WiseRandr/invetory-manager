import { Product, PerishableProduct, Inventory } from "./products.js";

const digitsText = "720"; // Last 3 digits of my Student ID (n10035720)
const last3Digits = Number(digitsText);
const seed = (last3Digits % 90) + 10; // (720 % 90) + 10 = 10

// Values from my Student ID
const lowStockLimit = (seed % 5) + 3; // (10 % 5) + 3 = 3 units or less is "Low Stock"
const importCount = (seed % 6) + 8; // (10 % 6) + 8 = 12 products maximum per import
const baseHue = seed % 360; // 10 % 360 = 10, used for the title border

const productsUrl = "https://dummyjson.com/products/category";
const ratesUrl = "https://api.frankfurter.dev/v1/latest";
const shelfLifeDays = 7; // The API has no expiry date, so imported groceries get 7 days

// Same products as my Assignment 1, used on the first visit only
const startingProducts = [
  {
    id: 1,
    name: "Wireless Mouse",
    category: "Electronics",
    quantity: 22,
    price: 18.99,
  },
  { id: 2, name: "Mouse", category: "Electronics", quantity: 19, price: 7.99 },
  {
    id: 3,
    name: "Keyboard",
    category: "Electronics",
    quantity: 20,
    price: 8.99,
  },
];

// Elements
const title = document.getElementById("title");
const message = document.getElementById("message");
const summary = document.getElementById("summary");
const emptyInfo = document.getElementById("emptyInfo");
const importBtn = document.getElementById("importBtn");
const nameInput = document.getElementById("nameInput");
const priceInput = document.getElementById("priceInput");
const productForm = document.getElementById("productForm");
const expiryInput = document.getElementById("expiryInput");
const searchInput = document.getElementById("searchInput");
const salesSummary = document.getElementById("salesSummary");
const importSelect = document.getElementById("importSelect");
const categoryInput = document.getElementById("categoryInput");
const quantityInput = document.getElementById("quantityInput");
const currencySelect = document.getElementById("currencySelect");
const salesBody = document.querySelector("#salesTable tbody");
const productBody = document.querySelector("#productTable tbody");

const inventory = new Inventory();
let sales = [];
let currency = "CAD"; // Prices are always saved in CAD
let rate = 1;

title.style.borderBottom = `4px solid hsl(${baseHue}, 70%, 50%)`;

// Helpers
function setMessage(text, color) {
  message.textContent = text;
  message.style.color = color;
}

function formatMoney(amount) {
  return `${(amount * rate).toFixed(2)} ${currency}`;
}

// Returns the date as "YYYY-MM-DD", the same format as the date input
function getDateFromToday(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);

  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

// A product with an expiry date is a PerishableProduct
function createProduct({ id, name, category, quantity, price, expiryDate }) {
  if (expiryDate) {
    return new PerishableProduct(
      id,
      name,
      category,
      quantity,
      price,
      expiryDate,
    );
  }

  return new Product(id, name, category, quantity, price);
}

// Storage
function saveInventory() {
  localStorage.setItem("inventory", JSON.stringify(inventory.getProducts()));
}

function saveSales() {
  localStorage.setItem("sales", JSON.stringify(sales));
}

function loadSavedData() {
  let savedProducts = startingProducts;

  try {
    savedProducts =
      JSON.parse(localStorage.getItem("inventory")) ?? startingProducts;
    sales = JSON.parse(localStorage.getItem("sales")) ?? [];
  } catch (error) {
    console.error("storage error:", error);
    setMessage("Could not read all the saved data.", "red");
  }

  // JSON only keeps the data, so we create the class objects again to get the methods back
  savedProducts.forEach((data) => inventory.add(createProduct(data)));
}

// Rendering
function addCell(row, text) {
  const cell = document.createElement("td");
  cell.textContent = text;
  row.appendChild(cell);
  return cell;
}

function addActionButton(cell, text, action) {
  const button = document.createElement("button");
  button.textContent = text;
  button.dataset.action = action;
  cell.appendChild(button);
}

function renderProducts() {
  const products = inventory.search(searchInput.value);
  productBody.textContent = "";

  products.forEach((product) => {
    const row = document.createElement("tr");
    row.dataset.id = product.id;

    addCell(row, product.id);
    addCell(row, product.name);
    addCell(row, product.category);
    addCell(row, product.quantity);
    addCell(row, formatMoney(product.price));
    addCell(row, product.expiryDate ?? "-");

    const status = product.getStatus(lowStockLimit);
    const statusCell = addCell(row, status);
    statusCell.classList.add(status.toLowerCase().replaceAll(" ", "-")); // "Low Stock" -> "low-stock"

    const actionCell = addCell(row, "");
    const amountInput = document.createElement("input");
    amountInput.type = "number";
    amountInput.min = 1;
    amountInput.value = 1;
    amountInput.setAttribute("aria-label", `Amount for ${product.name}`);
    actionCell.appendChild(amountInput);
    addActionButton(actionCell, "Sell", "sell");
    addActionButton(actionCell, "Restock", "restock");
    addActionButton(actionCell, "Remove", "remove");

    productBody.appendChild(row);
  });

  emptyInfo.textContent = products.length === 0 ? "No products found." : "";
  summary.textContent = `Products: ${inventory.getProducts().length} | Units: ${inventory.getTotalUnits()} | Total value: ${formatMoney(inventory.getTotalValue())}`;
}

function renderSales() {
  salesBody.textContent = "";

  // Newest sale first, reverse() changes the array so we use a copy
  [...sales].reverse().forEach((sale) => {
    const row = document.createElement("tr");
    addCell(row, new Date(sale.date).toLocaleString());
    addCell(row, sale.name);
    addCell(row, sale.quantity);
    addCell(row, formatMoney(sale.total));
    salesBody.appendChild(row);
  });

  const revenue = sales.reduce((sum, sale) => sum + sale.total, 0);
  salesSummary.textContent = `Sales: ${sales.length} | Revenue: ${formatMoney(revenue)}`;
}

// API calls
async function fetchJson(url) {
  const response = await fetch(url);

  // fetch doesn't fail on a 404 or 500, so we check it ourselves
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return await response.json();
}

async function importProducts() {
  const category = importSelect.value;
  setMessage("Loading...", "black");
  importBtn.disabled = true;

  try {
    const data = await fetchJson(
      `${productsUrl}/${category}?limit=${importCount}`,
    );
    const newItems = data.products.filter(
      (item) => !inventory.hasName(item.title),
    );

    newItems.forEach((item) => {
      // The API uses title and stock, our classes use name and quantity
      const product = createProduct({
        ...item,
        id: inventory.getNextId(),
        name: item.title,
        quantity: item.stock,
        expiryDate:
          category === "groceries" ? getDateFromToday(shelfLifeDays) : null,
      });
      inventory.add(product);
    });

    saveInventory();
    renderProducts();

    const skippedCount = data.products.length - newItems.length;
    setMessage(
      `${newItems.length} products imported, ${skippedCount} already in the inventory.`,
      "green",
    );
  } catch (error) {
    console.error("import error:", error);
    setMessage(
      `Could not import the products: ${error.message}. Please try again.`,
      "red",
    );
  } finally {
    importBtn.disabled = false;
  }
}

async function changeCurrency() {
  const newCurrency = currencySelect.value;
  setMessage("Loading...", "black");
  currencySelect.disabled = true;

  try {
    if (newCurrency === "CAD") {
      rate = 1; // No request needed, prices are already in CAD
    } else {
      const data = await fetchJson(
        `${ratesUrl}?base=CAD&symbols=${newCurrency}`,
      );
      rate = data.rates[newCurrency];
    }

    currency = newCurrency;
    renderProducts();
    renderSales();
    setMessage("", "");
  } catch (error) {
    console.error("currency error:", error);
    currencySelect.value = currency; // Go back to the currency that still works
    setMessage(
      `Could not load the exchange rate: ${error.message}. Please try again.`,
      "red",
    );
  } finally {
    currencySelect.disabled = false;
  }
}

// Product actions
function sellProduct(product, amount) {
  product.sell(amount);
  sales.push({
    name: product.name,
    quantity: amount,
    total: amount * product.price,
    date: new Date().toISOString(),
  });
  saveSales();
  renderSales();
  setMessage(`Sold ${amount} x ${product.describe()}`, "green");
}

function restockProduct(product, amount) {
  product.restock(amount);
  setMessage(`Restocked ${amount} x ${product.describe()}`, "green");
}

function removeProduct(product) {
  if (!confirm(`Remove ${product.name} from the inventory?`)) return;

  inventory.remove(product.id);
  setMessage(`${product.name} removed.`, "green");
}

// Events
productForm.addEventListener("submit", (event) => {
  event.preventDefault(); // Without this the page reloads

  const name = nameInput.value.trim();
  const category = categoryInput.value.trim();

  if (!name || !category || !quantityInput.value || !priceInput.value) {
    setMessage("Please fill the name, category, quantity and price.", "red");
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
  saveInventory();
  renderProducts();
  productForm.reset();
  setMessage(`Added ${product.describe()}`, "green");
});

// Event delegation: the rows are created later, so we listen on the table body
productBody.addEventListener("click", (event) => {
  const action = event.target.dataset.action;
  if (!action) return; // Not one of the buttons

  const row = event.target.closest("tr");
  const product = inventory.find(Number(row.dataset.id));
  const amount = Number(row.querySelector("input").value);

  try {
    if (action === "sell") sellProduct(product, amount);
    else if (action === "restock") restockProduct(product, amount);
    else if (action === "remove") removeProduct(product);

    saveInventory();
    renderProducts();
  } catch (error) {
    setMessage(error.message, "red");
  }
});

searchInput.addEventListener("input", renderProducts);

searchInput.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;

  searchInput.value = "";
  renderProducts();
});

importBtn.addEventListener("click", importProducts);
currencySelect.addEventListener("change", changeCurrency);

// Start
loadSavedData();
renderProducts();
renderSales();
