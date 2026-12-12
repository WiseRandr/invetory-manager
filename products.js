// Base class
export class Product {
  constructor(id, name, category, quantity, price) {
    this.id = id;
    this.name = name;
    this.category = category;
    this.quantity = quantity;
    this.price = price;
  }

  sell(amount) {
    Product.checkAmount(amount);

    if (amount > this.quantity) {
      throw new Error(`Only ${this.quantity} left for ${this.name}.`);
    }

    this.quantity -= amount;
  }

  restock(amount) {
    Product.checkAmount(amount);
    this.quantity += amount;
  }

  getValue() {
    return this.quantity * this.price;
  }

  getStatus(lowStockLimit) {
    if (this.quantity === 0) return "Out of Stock";
    if (this.quantity <= lowStockLimit) return "Low Stock";
    return "In Stock";
  }

  describe() {
    return `${this.name} (${this.quantity} in inventory)`;
  }

  static checkAmount(amount) {
    if (!Number.isInteger(amount) || amount <= 0) {
      throw new Error("The amount must be a whole number greater than zero.");
    }
  }
}

// Product with an expiry date, like groceries
export class PerishableProduct extends Product {
  constructor(id, name, category, quantity, price, expiryDate) {
    super(id, name, category, quantity, price);
    this.expiryDate = expiryDate; // "YYYY-MM-DD"
  }

  getDaysLeft() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Without T00:00:00 the date is read as UTC and can be one day off
    const expiry = new Date(`${this.expiryDate}T00:00:00`);
    return Math.round((expiry - today) / (1000 * 60 * 60 * 24));
  }

  // The expiry comes first, then we use the parent's stock status
  getStatus(lowStockLimit) {
    if (this.quantity > 0) {
      const daysLeft = this.getDaysLeft();
      if (daysLeft < 0) return "Expired";
      if (daysLeft <= 3) return "Expiring Soon";
    }

    return super.getStatus(lowStockLimit);
  }

  describe() {
    return `${super.describe()}, expires on ${this.expiryDate}`;
  }
}

// Holds all the products of the store
export class Inventory {
  #products = [];

  add(product) {
    this.#products.push(product);
  }

  remove(id) {
    this.#products = this.#products.filter((product) => product.id !== id);
  }

  find(id) {
    return this.#products.find((product) => product.id === id);
  }

  hasName(name) {
    return this.#products.some(
      (product) => product.name.toLowerCase() === name.toLowerCase(),
    );
  }

  // Search by name (partial) or by exact ID
  search(text) {
    const searchText = text.trim().toLowerCase();

    return this.#products.filter(
      (product) =>
        product.name.toLowerCase().includes(searchText) ||
        String(product.id) === searchText,
    );
  }

  getNextId() {
    const ids = this.#products.map((product) => product.id);
    return Math.max(0, ...ids) + 1;
  }

  // Returns a copy so the private list can't be changed from outside
  getProducts() {
    return [...this.#products];
  }

  getTotalUnits() {
    return this.#products.reduce((sum, product) => sum + product.quantity, 0);
  }

  getTotalValue() {
    return this.#products.reduce((sum, product) => sum + product.getValue(), 0);
  }
}
