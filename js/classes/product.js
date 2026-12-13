class Product {
  constructor(id, name, category, quantity, price) {
    this.id = id;
    this.name = name;
    this.category = category;
    this.quantity = quantity;
    this.price = price;
  }

  sell(amount) {
    this.checkAmount(amount, "Sale");

    if (amount > this.quantity) {
      throw new Error(
        `Insufficient quantity. Available quantity: ${this.quantity}.`,
      );
    }

    this.quantity -= amount;
  }

  restock(amount) {
    this.checkAmount(amount, "Restock");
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

  checkAmount(amount, type) {
    if (!Number.isInteger(amount)) {
      throw new Error(`${type} quantity must be a whole number.`);
    }

    if (amount <= 0) {
      throw new Error(`${type} quantity must be greater than zero.`);
    }
  }
}

export default Product;
