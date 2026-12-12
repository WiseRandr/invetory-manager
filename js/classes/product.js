class Product {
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

export default Product;
