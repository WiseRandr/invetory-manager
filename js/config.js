const digitsText = "720"; // Last 3 digits of my Student ID (n10035720)
const last3Digits = Number(digitsText);
const seed = (last3Digits % 90) + 10; // (720 % 90) + 10 = 10

// Values from my Student ID
export const lowStockLimit = (seed % 5) + 3; // (10 % 5) + 3 = 3 units or less is "Low Stock"
export const importCount = (seed % 6) + 8; // (10 % 6) + 8 = 12 products maximum per import
export const baseHue = (seed % 60) + 200; // (10 % 60) + 200 = 210, always a blue for the theme

export const shelfLifeDays = 7; // The API has no expiry date, so imported groceries get 7 days
