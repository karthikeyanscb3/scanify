
import { Product, ScanHistory, HistoryView } from '../types';
import * as db from './mockDatabase';
import { GoogleGenAI } from "@google/genai";

export const scanProduct = async (barcode: string): Promise<Product> => {
  await new Promise(r => setTimeout(r, 800));
  const product = db.saveScan(barcode);
  if (!product) {
    throw new Error('Product not found');
  }
  return product;
};

export const fetchHistory = async (view: HistoryView): Promise<ScanHistory[]> => {
  await new Promise(r => setTimeout(r, 500));
  return db.getFilteredHistory(view);
};

export const getProductByBarcode = async (barcode: string): Promise<Product> => {
  await new Promise(r => setTimeout(r, 500));
  const products = db.getProducts();
  const product = products.find(p => p.barcode === barcode);
  if (!product) throw new Error('Product not found');
  return product;
};

export const updateProductDetails = async (product: Product): Promise<void> => {
  await new Promise(r => setTimeout(r, 500));
  db.updateProduct(product);
};

export const generateProductImage = async (product: Product): Promise<string> => {
  // Initialize AI client right before use
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `A professional, high-quality studio product photograph of ${product.name} by ${product.brand}. 
  The image should have a clean, neutral background, perfect soft lighting, and look like a high-end official e-commerce product image. 
  Centered composition, high resolution.`;
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        imageConfig: {
          aspectRatio: "1:1"
        },
      },
    });

    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
    }
    throw new Error('Image data not found in response');
  } catch (error) {
    console.error("AI Generation Error:", error);
    throw error;
  }
};
