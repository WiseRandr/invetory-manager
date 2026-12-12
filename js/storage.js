// Same products as my Assignment 1, used on the first visit only
const startingProducts = [
  { id: 1, name: "Wireless Mouse", category: "Electronics", quantity: 22, price: 18.99 },
  { id: 2, name: "Mouse", category: "Electronics", quantity: 19, price: 7.99 },
  { id: 3, name: "Keyboard", category: "Electronics", quantity: 20, price: 8.99 },
];

export function loadProducts() {
  try {
    return JSON.parse(localStorage.getItem("inventory")) ?? startingProducts;
  } catch (error) {
    console.error("inventory storage error:", error);
    throw new Error("Could not read the saved inventory.");
  }
}

export function saveProducts(products) {
  localStorage.setItem("inventory", JSON.stringify(products));
}

export function loadSales() {
  try {
    return JSON.parse(localStorage.getItem("sales")) ?? [];
  } catch (error) {
    console.error("sales storage error:", error);
    throw new Error("Could not read the saved sales.");
  }
}

export function saveSales(sales) {
  localStorage.setItem("sales", JSON.stringify(sales));
}
