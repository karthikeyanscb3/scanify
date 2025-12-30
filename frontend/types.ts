
export interface User {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  avatar?: string;
}

export interface Product {
  id: number;
  barcode: string;
  name: string;
  brand: string;
  category: 'Food' | 'Other';
  ingredients?: string;
  manufactureDate: string;
  expiryDate: string;
  imageUrl?: string;
}

export interface ScanHistory {
  id: number;
  barcode: string;
  scannedAt: string;
  product?: Product;
}

export type HistoryView = 'daily' | 'weekly' | 'monthly';
