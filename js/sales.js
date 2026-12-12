import { loadSales } from "./storage.js";
import { addCell, formatMoney, setMessage } from "./ui.js";

// Elements
const message = document.getElementById("message");
const emptyInfo = document.getElementById("emptyInfo");
const totalSales = document.getElementById("totalSales");
const totalUnits = document.getElementById("totalUnits");
const totalRevenue = document.getElementById("totalRevenue");
const salesBody = document.querySelector("#salesTable tbody");

function renderSales(sales) {
  // Newest sale first, reverse() changes the array so we use a copy
  [...sales].reverse().forEach((sale) => {
    const row = document.createElement("tr");
    addCell(row, new Date(sale.date).toLocaleString(), "muted");
    addCell(row, sale.name, "table__name");
    addCell(row, sale.quantity, "table__number");
    addCell(row, formatMoney(sale.total), "table__number");
    salesBody.appendChild(row);
  });

  const units = sales.reduce((sum, sale) => sum + sale.quantity, 0);
  const revenue = sales.reduce((sum, sale) => sum + sale.total, 0);

  totalSales.textContent = sales.length;
  totalUnits.textContent = units;
  totalRevenue.textContent = formatMoney(revenue);
  emptyInfo.hidden = sales.length > 0;
}

// Start
try {
  renderSales(loadSales());
} catch (error) {
  setMessage(message, error.message, "error");
}
