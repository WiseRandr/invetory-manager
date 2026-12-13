# Inventory and Restocking Manager

CPAN 113 - Assignment 2
Wise Randriamialison (n10035720)

A web page that helps a small store manage its products, sales and restocking.

## How to run

The app uses JavaScript modules, so it must be opened with a local server.

1. Open this folder in VS Code.
2. Install the **Live Server** extension.
3. Right-click `index.html` and choose **Open with Live Server**.

An internet connection is needed to import products and change the currency. No API key is needed.

## Pages

| Page         | Content                                                    |
| ------------ | ---------------------------------------------------------- |
| `index.html` | Inventory, with popups to add, import and manage products  |
| `sales.html` | Sales history                                              |

## Project structure

```
index.html, sales.html
css/
  theme.css     variables and shared pieces (buttons, fields, badges, messages)
  main.css      header, footer, tables and popups
js/
  classes/      Product, PerishableProduct, Inventory and createProduct
  config.js     values from my Student ID
  api.js        API calls
  storage.js    saved data (localStorage)
  ui.js         functions shared by both pages
  home.js       inventory page
  sales.js      sales history page
```

## APIs

- [DummyJSON](https://dummyjson.com/docs/products) for the products to import
- [Frankfurter](https://frankfurter.dev/) for the exchange rates

The inventory and the sales are saved in the browser with `localStorage`.
