
import * as db from './mockDb';
import { HistoryView } from '../frontend/types';
import { isSameDay, isAfter, subWeeks, subMonths } from 'date-fns';

export const processScanRequest = async (barcode: string) => {
  // Simulate network latency
  await new Promise(r => setTimeout(r, 600));
  return db.addScanToHistory(barcode);
};

export const getFilteredHistory = async (type: HistoryView) => {
  await new Promise(r => setTimeout(r, 400));
  const history = db.getStoredHistory();
  const now = new Date();
  
  return history.filter(item => {
    const scanDate = new Date(item.scannedAt);
    if (type === 'daily') return isSameDay(scanDate, now);
    if (type === 'weekly') return isAfter(scanDate, subWeeks(now, 1));
    if (type === 'monthly') return isAfter(scanDate, subMonths(now, 1));
    return true;
  });
};

export const findProduct = async (barcode: string) => {
  const products = db.getStoredProducts();
  return products.find(p => p.barcode === barcode) || null;
};
