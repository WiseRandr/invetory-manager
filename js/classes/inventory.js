// Holds all the products of the store
class Inventory {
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
    return this.#products.some((product) => product.name.toLowerCase() === name.toLowerCase());
  }

  // Search by name (partial) or by exact ID
  search(text) {
    const searchText = text.trim().toLowerCase();

    return this.#products.filter(
      (product) =>
        product.name.toLowerCase().includes(searchText) || String(product.id) === searchText,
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

export default Inventory;
