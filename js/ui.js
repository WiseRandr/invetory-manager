import { baseHue } from "./config.js";

// Shared by the inventory page and the sales page
document.documentElement.style.setProperty("--hue", baseHue);

// type: "success", "error" or "loading"
export function setMessage(element, text, type) {
  element.textContent = text;
  element.className = `alert alert--${type}`;
  element.hidden = false;
}

export function formatMoney(amount, currency = "CAD") {
  return `${amount.toFixed(2)} ${currency}`;
}

export function addCell(row, text, className = "") {
  const cell = document.createElement("td");
  cell.textContent = text;
  cell.className = className;
  row.appendChild(cell);
  return cell;
}
