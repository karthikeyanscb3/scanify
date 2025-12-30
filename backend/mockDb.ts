
import { Product, ScanHistory } from '../frontend/types';
import { isSameDay, isAfter, subWeeks, subMonths } from 'date-fns';

const HISTORY_KEY = 'scanmaster_history_v2';
const PRODUCTS_KEY = 'scanmaster_products_v2';

const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 1,
    barcode: "8901234567890",
    name: "Classic Oat Milk",
    brand: "Oatly",
    category: "Food",
    ingredients: "Water, Oats (10%), Rapeseed oil, Minerals (calcium carbonate, calcium phosphates, potassium iodide), Salt, Vitamins (D2, riboflavin, B12).",
    manufactureDate: "2023-10-15",
    expiryDate: "2024-10-15"
  },
  {
    id: 2,
    barcode: "5012345678901",
    name: "Dark Chocolate 70%",
    brand: "Lindt",
    category: "Food",
    ingredients: "Cocoa mass, Sugar, Cocoa butter, Vanilla.",
    manufactureDate: "2023-08-01",
    expiryDate: "2025-08-01"
  }
];

export const getStoredProducts = (): Product[] => {
  const saved = localStorage.getItem(PRODUCTS_KEY);
  if (!saved) return DEFAULT_PRODUCTS;
  return JSON.parse(saved);
};

export const saveProductToDb = (product: Product) => {
  const products = getStoredProducts();
  const index = products.findIndex(p => p.barcode === product.barcode);
  if (index !== -1) {
    products[index] = product;
  } else {
    products.push(product);
  }
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
};

export const getStoredHistory = (): ScanHistory[] => {
  const saved = localStorage.getItem(HISTORY_KEY);
  if (!saved) return [];
  const history: ScanHistory[] = JSON.parse(saved);
  const products = getStoredProducts();
  return history.map(h => ({
    ...h,
    product: products.find(p => p.barcode === h.barcode)
  }));
};

export const addScanToHistory = (barcode: string): Product | null => {
  const products = getStoredProducts();
  const product = products.find(p => p.barcode === barcode);
  
  const history = getStoredHistory();
  const newEntry: ScanHistory = {
    id: Date.now(),
    barcode,
    scannedAt: new Date().toISOString()
  };
  
  localStorage.setItem(HISTORY_KEY, JSON.stringify([newEntry, ...history]));
  return product || null;
};
