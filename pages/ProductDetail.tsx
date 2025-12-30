
import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { getProductByBarcode, updateProductDetails, generateProductImage } from '../services/api';
import { Product } from '../types';
import { ICONS } from '../constants';
import { format, differenceInDays, parseISO } from 'date-fns';
import { Sparkles, Upload, Image as ImageIcon, Loader2, RefreshCw } from 'lucide-react';

const ProductDetail: React.FC = () => {
  const { barcode } = useParams<{ barcode: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (barcode) {
      loadProduct();
    }
  }, [barcode]);

  const loadProduct = async () => {
    try {
      setLoading(true);
      const data = await getProductByBarcode(barcode!);
      setProduct(data);
    } catch (err) {
      setError("Product details not available");
    } finally {
      setLoading(false);
    }
  };

  const getExpiryStatus = () => {
    if (!product) return null;
    const expiry = parseISO(product.expiryDate);
    const daysLeft = differenceInDays(expiry, new Date());
    
    if (daysLeft < 0) return { label: 'Expired', color: 'bg-red-100 text-red-700', icon: ICONS.Error };
    if (daysLeft <= 30) return { label: `Expiring in ${daysLeft} days`, color: 'bg-orange-100 text-orange-700', icon: ICONS.Info, isWarning: true };
    return null;
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && product) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        const updatedProduct = { ...product, imageUrl: base64String };
        setProduct(updatedProduct);
        await updateProductDetails(updatedProduct);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerateImage = async () => {
    if (!product) return;
    try {
      setIsGenerating(true);
      const generatedUrl = await generateProductImage(product);
      const updatedProduct = { ...product, imageUrl: generatedUrl };
      setProduct(updatedProduct);
      await updateProductDetails(updatedProduct);
    } catch (err) {
      console.error(err);
      alert("Failed to generate image. Please check your API configuration and try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const expiryStatus = getExpiryStatus();

  if (loading) {
    return (
      <Layout showBack title="Details">
        <div className="p-10 flex flex-col items-center">
          <div className="animate-pulse flex flex-col items-center w-full space-y-4">
            <div className="w-full aspect-square bg-gray-200 rounded-[2.5rem]"></div>
            <div className="h-8 w-3/4 bg-gray-200 rounded-lg"></div>
            <div className="h-4 w-1/2 bg-gray-200 rounded-lg"></div>
          </div>
        </div>
      </Layout>
    );
  }

  if (error || !product) {
    return (
      <Layout showBack title="Error">
        <div className="p-10 text-center">
          <p className="text-gray-500 mb-6">{error || "Product not found"}</p>
          <button 
            onClick={() => navigate('/')} 
            className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-2xl shadow-lg"
          >
            Back to Home
          </button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout showBack title="Product Info">
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
        {/* Product Image Section */}
        <div className="px-6 pt-4">
          <div className="relative aspect-square w-full bg-white rounded-[2.5rem] overflow-hidden shadow-xl border border-gray-100 group">
            {product.imageUrl ? (
              <img 
                src={product.imageUrl} 
                alt={product.name} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-gray-50 text-gray-300">
                <div className="p-6 bg-white rounded-full shadow-inner mb-4">
                  <ImageIcon size={48} strokeWidth={1.5} className="text-gray-200" />
                </div>
                <p className="text-sm font-bold text-gray-400">No Image Found</p>
              </div>
            )}

            {/* AI Generation Loading State */}
            {isGenerating && (
              <div className="absolute inset-0 bg-indigo-900/40 backdrop-blur-md flex flex-col items-center justify-center text-white z-20">
                <div className="relative">
                  <Loader2 className="w-12 h-12 animate-spin text-white opacity-20" />
                  <Sparkles className="absolute inset-0 w-12 h-12 animate-pulse text-indigo-300" />
                </div>
                <p className="mt-4 text-sm font-black tracking-widest uppercase">Creating Visuals...</p>
                <p className="text-[10px] mt-1 opacity-70">Gemini AI is crafting your image</p>
              </div>
            )}

            {/* Floating Action Menu (Mobile Friendly) */}
            {!isGenerating && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 p-2 bg-white/90 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/50 opacity-0 group-hover:opacity-100 md:opacity-100 transition-opacity">
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="p-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition-all active:scale-95"
                  title="Upload image"
                >
                  <Upload size={20} />
                </button>
                <button 
                  onClick={handleGenerateImage}
                  className="flex items-center gap-2 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs shadow-lg shadow-indigo-200 transition-all active:scale-95"
                >
                  <Sparkles size={16} />
                  {product.imageUrl ? 'Regenerate AI' : 'AI Generate'}
                </button>
              </div>
            )}
            
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              onChange={handleFileUpload}
            />
          </div>
        </div>

        {/* Expiry Warning Banner */}
        {expiryStatus && (
          <div className={`mx-6 mt-6 p-4 rounded-2xl flex items-center gap-3 ${expiryStatus.color} animate-pulse shadow-sm`}>
            <div className="bg-white/50 p-1.5 rounded-lg">
              {expiryStatus.icon}
            </div>
            <span className="text-sm font-bold">{expiryStatus.label}</span>
          </div>
        )}

        {/* Product Details Section */}
        <div className="px-6 pt-6">
          <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-gray-100 mb-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider mb-2 ${product.category === 'Food' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>
                  {product.category}
                </span>
                <h2 className="text-2xl font-black text-gray-900 leading-tight">{product.name}</h2>
                <p className="text-indigo-600 font-bold text-lg">{product.brand}</p>
              </div>
              <div className="p-4 bg-indigo-50 rounded-2xl text-indigo-600">
                {ICONS.Package}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-6">
              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                <p className="text-[10px] text-gray-400 font-black uppercase mb-1">Barcode</p>
                <p className="text-xs font-mono font-bold text-gray-700">{product.barcode}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                <p className="text-[10px] text-gray-400 font-black uppercase mb-1">Status</p>
                <div className="flex items-center gap-1.5">
                   <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                   <p className="text-xs font-bold text-emerald-700">Database Match</p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {product.ingredients && (
              <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                  Ingredients
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed font-medium">
                  {product.ingredients}
                </p>
              </section>
            )}

            <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">
                Quality Timeline
              </h3>
              <div className="space-y-6 relative ml-1">
                <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-gray-100"></div>
                
                <div className="flex gap-4 relative">
                  <div className="w-6 h-6 rounded-full bg-indigo-100 border-4 border-white shadow-sm flex-shrink-0 z-10"></div>
                  <div>
                    <p className="text-[10px] font-black text-gray-400 uppercase">Production</p>
                    <p className="text-sm font-bold text-gray-800">{format(parseISO(product.manufactureDate), 'MMMM d, yyyy')}</p>
                  </div>
                </div>

                <div className="flex gap-4 relative">
                  <div className={`w-6 h-6 rounded-full border-4 border-white shadow-sm flex-shrink-0 z-10 ${expiryStatus?.isWarning ? 'bg-orange-500' : 'bg-red-500'}`}></div>
                  <div>
                    <p className="text-[10px] font-black text-gray-400 uppercase">Safe Use Until</p>
                    <p className={`text-sm font-black ${expiryStatus?.isWarning ? 'text-orange-600' : 'text-red-600'}`}>
                      {format(parseISO(product.expiryDate), 'MMMM d, yyyy')}
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ProductDetail;
