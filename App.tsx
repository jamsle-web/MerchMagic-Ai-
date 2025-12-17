import React, { useState } from 'react';
import { UploadZone } from './components/UploadZone';
import { ProductType, Mockup } from './types';
import { generateProductMockup } from './services/geminiService';
import { Button } from './components/Button';
import { MockupEditor } from './components/MockupEditor';
import { 
  Shirt, 
  Coffee, 
  ShoppingBag, 
  Loader2, 
  Sparkles, 
  LayoutGrid,
  Palette,
  Check,
  Save,
  FolderDown
} from 'lucide-react';

const PRODUCTS = [
  { type: ProductType.TSHIRT, icon: Shirt, label: 'T-Shirt' },
  { type: ProductType.HOODIE, icon: Shirt, label: 'Hoodie' }, // Reusing icon for simplicity
  { type: ProductType.MUG, icon: Coffee, label: 'Mug' },
  { type: ProductType.TOTE, icon: ShoppingBag, label: 'Tote' },
  { type: ProductType.CAP, icon: Palette, label: 'Cap' },
];

const COLOR_PRESETS = [
  { name: 'White', class: 'bg-white border-slate-200' },
  { name: 'Black', class: 'bg-slate-900 border-slate-700' },
  { name: 'Navy', class: 'bg-blue-900 border-blue-800' },
  { name: 'Heather Grey', class: 'bg-gray-400 border-gray-300' },
  { name: 'Red', class: 'bg-red-600 border-red-500' },
  { name: 'Forest', class: 'bg-emerald-800 border-emerald-700' },
  { name: 'Royal', class: 'bg-indigo-600 border-indigo-500' },
  { name: 'Sand', class: 'bg-orange-100 border-orange-200' },
];

const STORAGE_KEY = 'merch_magic_config_v1';

export default function App() {
  const [logo, setLogo] = useState<string | null>(null);
  const [selectedProducts, setSelectedProducts] = useState<ProductType[]>([ProductType.TSHIRT]);
  const [productColor, setProductColor] = useState<string>('White');
  const [mockups, setMockups] = useState<Mockup[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [editingMockup, setEditingMockup] = useState<Mockup | null>(null);
  const [showSaveFeedback, setShowSaveFeedback] = useState(false);

  const handleProductToggle = (type: ProductType) => {
    setSelectedProducts(prev => 
      prev.includes(type) 
        ? prev.filter(p => p !== type)
        : [...prev, type]
    );
  };

  const handleSaveConfig = () => {
    try {
      const config = {
        logo,
        selectedProducts,
        productColor
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
      setShowSaveFeedback(true);
      setTimeout(() => setShowSaveFeedback(false), 2000);
    } catch (e) {
      alert("Could not save design. The logo file might be too large for your browser's local storage.");
    }
  };

  const handleLoadConfig = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const config = JSON.parse(saved);
        if (config.logo) setLogo(config.logo);
        if (config.selectedProducts) setSelectedProducts(config.selectedProducts);
        if (config.productColor) setProductColor(config.productColor);
      } else {
        alert("No saved design found.");
      }
    } catch (e) {
      console.error("Failed to load config", e);
    }
  };

  const handleGenerate = async () => {
    if (!logo || selectedProducts.length === 0) return;

    setIsGenerating(true);
    const newMockups: Mockup[] = selectedProducts.map(type => ({
      id: crypto.randomUUID(),
      type,
      imageUrl: '',
      status: 'generating',
      timestamp: Date.now(),
      originalPrompt: ''
    }));

    setMockups(prev => [...newMockups, ...prev]);

    // Process concurrently-ish
    await Promise.allSettled(newMockups.map(async (mockup) => {
      try {
        const url = await generateProductMockup(logo, mockup.type, productColor);
        setMockups(current => 
          current.map(m => m.id === mockup.id ? { ...m, imageUrl: url, status: 'completed' } : m)
        );
      } catch (error) {
        setMockups(current => 
          current.map(m => m.id === mockup.id ? { ...m, status: 'failed' } : m)
        );
      }
    }));

    setIsGenerating(false);
  };

  const handleMockupUpdate = (id: string, newUrl: string) => {
    setMockups(current => 
      current.map(m => m.id === id ? { ...m, imageUrl: newUrl } : m)
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-indigo-500/30">
      
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-1.5 rounded-lg">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight">MerchMagic<span className="text-indigo-400">AI</span></span>
          </div>
          <div className="text-xs text-slate-500 font-medium">
            Powered by Gemini 2.5
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Left Panel: Configuration */}
          <div className="lg:col-span-4 space-y-8">
            
            {/* Save/Load Controls */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
               <h2 className="font-semibold text-slate-100">Configuration</h2>
               <div className="flex gap-2">
                 <button
                   onClick={handleSaveConfig}
                   className={`
                     flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg transition-all border
                     ${showSaveFeedback 
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white border-slate-700'
                     }
                   `}
                   title="Save current configuration to browser storage"
                 >
                   {showSaveFeedback ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                   {showSaveFeedback ? 'Saved' : 'Save'}
                 </button>
                 <button
                   onClick={handleLoadConfig}
                   className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 rounded-lg transition-colors border border-indigo-500/20"
                   title="Load last saved configuration"
                 >
                   <FolderDown className="w-3.5 h-3.5" />
                   Load Last
                 </button>
               </div>
            </div>

            <section>
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-slate-200">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-slate-800 text-xs text-slate-400 border border-slate-700">1</span>
                Upload Brand Asset
              </h2>
              <UploadZone 
                onFileSelect={setLogo} 
                currentFile={logo} 
                onClear={() => setLogo(null)} 
              />
            </section>

            <section>
               <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-slate-200">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-slate-800 text-xs text-slate-400 border border-slate-700">2</span>
                Product Color
              </h2>
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {COLOR_PRESETS.map((color) => (
                    <button
                      key={color.name}
                      onClick={() => setProductColor(color.name)}
                      className={`
                        w-8 h-8 rounded-full border-2 transition-all flex items-center justify-center
                        ${color.class}
                        ${productColor === color.name ? 'ring-2 ring-indigo-500 ring-offset-2 ring-offset-slate-900 scale-110' : 'hover:scale-110'}
                      `}
                      title={color.name}
                    >
                      {productColor === color.name && (
                        <Check className={`w-4 h-4 ${['White', 'Heather Grey', 'Sand'].includes(color.name) ? 'text-slate-900' : 'text-white'}`} />
                      )}
                    </button>
                  ))}
                </div>
                <div>
                   <label className="block text-xs text-slate-500 mb-1.5 ml-1">Or custom color name:</label>
                   <input 
                    type="text" 
                    value={productColor}
                    onChange={(e) => setProductColor(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                    placeholder="e.g. Pastel Pink"
                   />
                </div>
              </div>
            </section>

            <section>
               <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-slate-200">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-slate-800 text-xs text-slate-400 border border-slate-700">3</span>
                Select Merchandise
              </h2>
              <div className="grid grid-cols-2 gap-3">
                {PRODUCTS.map((prod) => (
                  <button
                    key={prod.type}
                    onClick={() => handleProductToggle(prod.type)}
                    className={`
                      flex flex-col items-center justify-center p-4 rounded-xl border transition-all duration-200
                      ${selectedProducts.includes(prod.type)
                        ? 'bg-indigo-600/10 border-indigo-500 text-indigo-200 shadow-inner'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:bg-slate-800'
                      }
                    `}
                  >
                    <prod.icon className={`w-6 h-6 mb-2 ${selectedProducts.includes(prod.type) ? 'text-indigo-400' : 'text-slate-500'}`} />
                    <span className="text-sm font-medium">{prod.label}</span>
                  </button>
                ))}
              </div>
            </section>

            <Button 
              onClick={handleGenerate}
              disabled={!logo || selectedProducts.length === 0 || !productColor}
              isLoading={isGenerating}
              className="w-full py-4 text-lg shadow-indigo-500/25"
              icon={<Sparkles className="w-5 h-5" />}
            >
              Generate Mockups
            </Button>

            <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 text-sm text-slate-400">
              <p className="flex gap-2">
                <LayoutGrid className="w-5 h-5 flex-shrink-0 text-indigo-400" />
                Once generated, click on any mockup to enter the AI Editor. You can ask Gemini to change colors, backgrounds, or lighting styles instantly.
              </p>
            </div>
          </div>

          {/* Right Panel: Results Grid */}
          <div className="lg:col-span-8">
             <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-slate-200">Your Collection</h2>
                <span className="text-sm text-slate-500">{mockups.length} items</span>
             </div>

            {mockups.length === 0 ? (
              <div className="h-[600px] border-2 border-dashed border-slate-800 rounded-2xl flex flex-col items-center justify-center text-slate-600 bg-slate-900/30">
                <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center mb-4 border border-slate-800">
                  <Sparkles className="w-8 h-8 text-slate-700" />
                </div>
                <p className="text-lg font-medium">Ready to create</p>
                <p className="text-sm mt-1">Select your logo and products to begin</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {mockups.map((mockup) => (
                  <div 
                    key={mockup.id}
                    className="group relative aspect-square bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden hover:border-indigo-500/50 transition-all duration-300 shadow-xl"
                  >
                    {mockup.status === 'generating' ? (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-indigo-400">
                        <Loader2 className="w-8 h-8 animate-spin mb-3" />
                        <span className="text-sm font-medium animate-pulse">Designing {mockup.type}...</span>
                      </div>
                    ) : mockup.status === 'failed' ? (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-red-400 p-6 text-center">
                        <span className="text-sm">Generation failed. Please try again.</span>
                      </div>
                    ) : (
                      <>
                        <img 
                          src={mockup.imageUrl} 
                          alt={mockup.type} 
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-6">
                          <p className="text-white font-medium mb-1">{mockup.type}</p>
                          <Button 
                            variant="primary" 
                            size="sm"
                            className="w-full mt-2"
                            onClick={() => setEditingMockup(mockup)}
                          >
                            Open AI Editor
                          </Button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {editingMockup && (
        <MockupEditor 
          mockup={editingMockup} 
          onClose={() => setEditingMockup(null)}
          onUpdate={handleMockupUpdate}
        />
      )}
    </div>
  );
}