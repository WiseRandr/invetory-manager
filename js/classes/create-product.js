import Product from "./product.js";
import PerishableProduct from "./perishable-product.js";

// Builds the right class: a product with an expiry date is a PerishableProduct
function createProduct({ id, name, category, quantity, price, expiryDate }) {
  if (expiryDate) {
    return new PerishableProduct(id, name, category, quantity, price, expiryDate);
  }

  return new Product(id, name, category, quantity, price);
}

export default createProduct;
