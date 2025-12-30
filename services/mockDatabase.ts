
import { Product, ScanHistory } from '../types';
import { isSameDay, isAfter, subWeeks, subMonths } from 'date-fns';

// In-memory data combined with localStorage for persistence
const STORAGE_KEY = 'scan_history_db';
const PRODUCTS_STORAGE_KEY = 'products_db';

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
  },
  {
    id: 3,
    barcode: "4001234567892",
    name: "Eco-Friendly Cleaner",
    brand: "Method",
    category: "Other",
    manufactureDate: "2023-12-01",
    expiryDate: "2026-12-01"
  }
];

export const getProducts = (): Product[] => {
  const saved = localStorage.getItem(PRODUCTS_STORAGE_KEY);
  if (!saved) return DEFAULT_PRODUCTS;
  return JSON.parse(saved);
};

export const updateProduct = (updatedProduct: Product) => {
  const products = getProducts();
  const index = products.findIndex(p => p.barcode === updatedProduct.barcode);
  if (index !== -1) {
    products[index] = updatedProduct;
  } else {
    products.push(updatedProduct);
  }
  localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
};

export const getHistory = (): ScanHistory[] => {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return [];
  const history: ScanHistory[] = JSON.parse(saved);
  const products = getProducts();
  return history.map(h => ({
    ...h,
    product: products.find(p => p.barcode === h.barcode)
  }));
};

export const saveScan = (barcode: string): Product | null => {
  const products = getProducts();
  const product = products.find(p => p.barcode === barcode);
  
  const history = getHistory();
  const newEntry: ScanHistory = {
    id: Date.now(),
    barcode,
    scannedAt: new Date().toISOString()
  };
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify([newEntry, ...history]));
  
  return product || null;
};

export const getFilteredHistory = (type: 'daily' | 'weekly' | 'monthly') => {
  const history = getHistory();
  const now = new Date();
  
  return history.filter(item => {
    const scanDate = new Date(item.scannedAt);
    if (type === 'daily') return isSameDay(scanDate, now);
    if (type === 'weekly') return isAfter(scanDate, subWeeks(now, 1));
    if (type === 'monthly') return isAfter(scanDate, subMonths(now, 1));
    return true;
  });
};
