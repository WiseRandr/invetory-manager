import Product from "./product.js";

// Product with an expiry date, like groceries
class PerishableProduct extends Product {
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

export default PerishableProduct;
