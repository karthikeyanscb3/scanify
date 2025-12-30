
import { Product, ScanHistory, HistoryView } from '../types';
import * as backend from '../../backend/controller';
import * as db from '../../backend/mockDb';
import { GoogleGenAI } from "@google/genai";

export const scanProduct = async (barcode: string): Promise<Product> => {
  const product = await backend.processScanRequest(barcode);
  if (!product) throw new Error('Product not found');
  return product;
};

export const fetchHistory = async (view: HistoryView): Promise<ScanHistory[]> => {
  return await backend.getFilteredHistory(view);
};

export const getProductByBarcode = async (barcode: string): Promise<Product> => {
  const product = await backend.findProduct(barcode);
  if (!product) throw new Error('Product not found');
  return product;
};

export const updateProductDetails = async (product: Product): Promise<void> => {
  db.saveProductToDb(product);
};

export const generateProductImage = async (product: Product): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `A professional studio product photograph of ${product.name} by ${product.brand}. Clean background, soft lighting.`;
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: [{ parts: [{ text: prompt }] }],
    config: { imageConfig: { aspectRatio: "1:1" } },
  });

  const part = response.candidates?.[0].content.parts.find(p => p.inlineData);
  if (part?.inlineData) {
    return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
  }
  throw new Error('Image generation failed');
};
