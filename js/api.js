const productsUrl = "https://dummyjson.com/products/category";
const ratesUrl = "https://api.frankfurter.dev/v1/latest";

async function fetchJson(url) {
  const response = await fetch(url);

  // fetch doesn't fail on a 404 or 500, so we check it ourselves
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return await response.json();
}

// API call 1: products of one category
export async function fetchProducts(category, limit) {
  const data = await fetchJson(`${productsUrl}/${category}?limit=${limit}`);
  return data.products;
}

// API call 2: how much is 1 CAD in another currency
export async function fetchRate(currency) {
  const data = await fetchJson(`${ratesUrl}?base=CAD&symbols=${currency}`);
  return data.rates[currency];
}
