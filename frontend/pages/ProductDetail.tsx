
import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '../components/Layout';
import { getProductByBarcode, updateProductDetails, generateProductImage } from '../services/api';
import { Product } from '../types';
import { ICONS } from '../constants';
import { format, parseISO } from 'date-fns';
import { Sparkles, Image as ImageIcon, Loader2, Edit3, Save, X, Scan, PlusCircle } from 'lucide-react';

const ProductDetail: React.FC = () => {
  const { barcode } = useParams<{ barcode: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEditing, setIsEditing] = useState(searchParams.get('mode') === 'create');
  const [editedProduct, setEditedProduct] = useState<Product | null>(null);

  useEffect(() => {
    if (barcode) loadProduct();
  }, [barcode]);

  const loadProduct = async () => {
    try {
      setLoading(true);
      const data = await getProductByBarcode(barcode!);
      setProduct(data);
      setEditedProduct(data);
    } catch (err) {
      // Product not found, prepare for creation
      const emptyProduct: Product = {
        id: Date.now(),
        barcode: barcode || '',
        name: '',
        brand: '',
        category: 'Food',
        manufactureDate: new Date().toISOString().split('T')[0],
        expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      };
      setProduct(null);
      setEditedProduct(emptyProduct);
      setIsEditing(true);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateImage = async () => {
    if (!editedProduct) return;
    try {
      setIsGenerating(true);
      const generatedUrl = await generateProductImage(editedProduct);
      const updatedProduct = { ...editedProduct, imageUrl: generatedUrl };
      setEditedProduct(updatedProduct);
      if (product) {
        setProduct(updatedProduct);
        await updateProductDetails(updatedProduct);
      }
    } catch (err) {
      alert("Failed to generate image.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!editedProduct) return;
    if (!editedProduct.name || !editedProduct.brand) {
      alert("Please enter at least a name and brand.");
      return;
    }
    try {
      setLoading(true);
      await updateProductDetails(editedProduct);
      setProduct(editedProduct);
      setIsEditing(false);
      // If we were in create mode, clear the search param
      if (searchParams.get('mode') === 'create') {
        navigate(`/product/${barcode}`, { replace: true });
      }
    } catch (err) {
      alert("Failed to update product.");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (editedProduct) {
      setEditedProduct({ ...editedProduct, [name]: value });
    }
  };

  if (loading && !isEditing) return <Layout showBack title="Details"><div className="p-10 text-center font-bold">Loading...</div></Layout>;

  return (
    <Layout showBack title={isEditing ? (product ? "Edit Product" : "New Product") : "Product Info"}>
      <div className="px-6 pt-4 pb-12">
        {/* Product Image Section */}
        <div className="relative aspect-square w-full bg-white rounded-[2.5rem] overflow-hidden shadow-xl border border-gray-100 group">
          {(editedProduct?.imageUrl || product?.imageUrl) ? (
            <img src={editedProduct?.imageUrl || product?.imageUrl} alt="Product" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gray-50 text-gray-300">
              <ImageIcon size={48} strokeWidth={1.5} />
              {isEditing && <p className="text-[10px] font-black uppercase mt-4 tracking-widest text-gray-400">Generate AI visual</p>}
            </div>
          )}
          {isGenerating && (
            <div className="absolute inset-0 bg-indigo-900/40 backdrop-blur-md flex flex-col items-center justify-center text-white z-20">
              <Loader2 className="w-12 h-12 animate-spin" />
              <p className="mt-4 font-black uppercase tracking-widest text-xs">Creating Visuals...</p>
            </div>
          )}
          {!isGenerating && isEditing && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 p-2 bg-white/90 rounded-2xl shadow-2xl backdrop-blur-sm border border-white/50">
              <button onClick={handleGenerateImage} className="flex items-center gap-2 px-4 py-3 bg-[#5B50FF] text-white rounded-xl font-bold text-xs active:scale-95 transition-all">
                <Sparkles size={16} /> {editedProduct?.imageUrl ? 'Regenerate' : 'AI Generate'}
              </button>
            </div>
          )}
        </div>

        {!isEditing && product ? (
          <div className="mt-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="flex justify-between items-start mb-2">
              <h2 className="text-2xl font-black text-gray-900 leading-tight">{product.name}</h2>
              <button 
                onClick={() => setIsEditing(true)}
                className="p-2 bg-indigo-50 text-[#5B50FF] rounded-xl hover:bg-indigo-100 transition-colors"
              >
                <Edit3 size={20} />
              </button>
            </div>
            <p className="text-[#5B50FF] font-bold mb-6">{product.brand}</p>
            
            <div className="space-y-4">
              <div className="bg-gray-50 p-6 rounded-[2rem] border border-gray-100 shadow-sm">
                 <div className="flex items-center justify-between mb-4">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Safe Use Until</p>
                    <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                 </div>
                 <p className="text-2xl font-black text-red-600">{format(parseISO(product.expiryDate), 'MMMM d, yyyy')}</p>
              </div>

              {product.ingredients && (
                <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Ingredients</p>
                  <p className="text-sm text-gray-600 leading-relaxed font-medium">
                    {product.ingredients}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                  <p className="text-[10px] text-gray-400 font-black uppercase mb-1">Category</p>
                  <p className="text-sm font-bold text-gray-800">{product.category}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                  <p className="text-[10px] text-gray-400 font-black uppercase mb-1">Produced</p>
                  <p className="text-sm font-bold text-gray-800">{format(parseISO(product.manufactureDate), 'MMM yyyy')}</p>
                </div>
              </div>
            </div>

            {/* Scan Next Product Button */}
            <div className="mt-10">
              <button 
                onClick={() => navigate('/scan')}
                className="w-full bg-[#5B50FF] text-white py-5 px-6 rounded-2xl font-black text-lg shadow-[0_12px_24px_-6px_rgba(91,80,255,0.3)] active:scale-95 transition-all flex items-center justify-center gap-3"
              >
                <Scan size={24} />
                Scan Next Product
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-8 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4 mb-2 block">Product Name</label>
                <input 
                  type="text" 
                  name="name" 
                  placeholder="e.g. Greek Yogurt"
                  value={editedProduct?.name || ''} 
                  onChange={handleInputChange}
                  className="w-full p-4 bg-gray-50 border-2 border-transparent focus:border-[#5B50FF] rounded-2xl outline-none font-bold transition-all"
                />
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4 mb-2 block">Brand</label>
                <input 
                  type="text" 
                  name="brand" 
                  placeholder="e.g. Chobani"
                  value={editedProduct?.brand || ''} 
                  onChange={handleInputChange}
                  className="w-full p-4 bg-gray-50 border-2 border-transparent focus:border-[#5B50FF] rounded-2xl outline-none font-bold transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4 mb-2 block">Category</label>
                  <select 
                    name="category" 
                    value={editedProduct?.category || 'Other'} 
                    onChange={handleInputChange}
                    className="w-full p-4 bg-gray-50 border-2 border-transparent focus:border-[#5B50FF] rounded-2xl outline-none font-bold transition-all appearance-none"
                  >
                    <option value="Food">Food</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4 mb-2 block">Expiry Date</label>
                  <input 
                    type="date" 
                    name="expiryDate" 
                    value={editedProduct?.expiryDate || ''} 
                    onChange={handleInputChange}
                    className="w-full p-4 bg-gray-50 border-2 border-transparent focus:border-[#5B50FF] rounded-2xl outline-none font-bold transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4 mb-2 block">Ingredients (Optional)</label>
                <textarea 
                  name="ingredients" 
                  value={editedProduct?.ingredients || ''} 
                  onChange={handleInputChange}
                  rows={3}
                  placeholder="List main ingredients..."
                  className="w-full p-4 bg-gray-50 border-2 border-transparent focus:border-[#5B50FF] rounded-2xl outline-none font-medium transition-all resize-none"
                />
              </div>
              
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4 mb-2 block">Barcode</label>
                <div className="w-full p-4 bg-gray-100 rounded-2xl font-mono text-xs font-bold text-gray-500 border border-gray-200">
                  {barcode}
                </div>
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              {product && (
                <button 
                  onClick={() => { setIsEditing(false); setEditedProduct(product); }}
                  className="flex-1 flex items-center justify-center gap-2 bg-gray-100 text-gray-600 py-4 rounded-2xl font-bold active:scale-95 transition-all"
                >
                  <X size={18} /> Cancel
                </button>
              )}
              <button 
                onClick={handleSave}
                className="flex-auto flex items-center justify-center gap-2 bg-[#5B50FF] text-white py-4 px-8 rounded-2xl font-bold shadow-lg shadow-indigo-100 active:scale-95 transition-all"
              >
                <Save size={18} /> {product ? 'Save Changes' : 'Register Product'}
              </button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default ProductDetail;
