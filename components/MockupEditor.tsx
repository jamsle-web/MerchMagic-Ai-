import React, { useState, useRef, useEffect } from 'react';
import { X, Wand2, Download, RefreshCw, Undo, MessageSquare } from 'lucide-react';
import { Mockup } from '../types';
import { Button } from './Button';
import { editMockupImage } from '../services/geminiService';

interface MockupEditorProps {
  mockup: Mockup;
  onClose: () => void;
  onUpdate: (id: string, newImageUrl: string) => void;
}

export const MockupEditor: React.FC<MockupEditorProps> = ({ mockup, onClose, onUpdate }) => {
  const [currentImage, setCurrentImage] = useState(mockup.imageUrl);
  const [history, setHistory] = useState<string[]>([mockup.imageUrl]);
  const [prompt, setPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleEdit = async () => {
    if (!prompt.trim()) return;
    
    setIsProcessing(true);
    setError(null);
    try {
      const newImage = await editMockupImage(currentImage, prompt);
      setCurrentImage(newImage);
      setHistory(prev => [...prev, newImage]);
      onUpdate(mockup.id, newImage);
      setPrompt('');
    } catch (err) {
      setError("Failed to edit image. Please try a different instruction.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUndo = () => {
    if (history.length > 1) {
      const newHistory = [...history];
      newHistory.pop(); // Remove current
      const prevImage = newHistory[newHistory.length - 1];
      setHistory(newHistory);
      setCurrentImage(prevImage);
      onUpdate(mockup.id, prevImage);
    }
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = currentImage;
    link.download = `mockup-${mockup.type.toLowerCase()}-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-sm">
      <div className="w-full max-w-5xl bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 overflow-hidden flex flex-col md:flex-row h-[85vh]">
        
        {/* Image Preview Area */}
        <div className="flex-1 bg-slate-950/50 relative flex items-center justify-center p-8 overflow-hidden">
          <img 
            src={currentImage} 
            alt={mockup.type} 
            className="max-w-full max-h-full object-contain shadow-2xl rounded-lg"
          />
           <div className="absolute top-4 left-4">
             <span className="px-3 py-1 bg-slate-900/80 backdrop-blur text-xs font-medium text-slate-300 rounded-full border border-slate-700">
                {mockup.type}
             </span>
           </div>
        </div>

        {/* Controls Sidebar */}
        <div className="w-full md:w-96 bg-slate-900 border-l border-slate-700 flex flex-col">
          <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-slate-800/50">
            <h3 className="font-semibold text-white flex items-center gap-2">
              <Wand2 className="w-4 h-4 text-indigo-400" />
              AI Editor
            </h3>
            <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 p-6 overflow-y-auto space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Magic Instruction
              </label>
              <div className="relative">
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="E.g., Change the shirt color to navy blue, Add a vintage film grain, Place on a wooden table..."
                  className="w-full h-32 bg-slate-800 border border-slate-700 rounded-lg p-3 text-slate-200 placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none text-sm"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleEdit();
                    }
                  }}
                />
                <div className="absolute bottom-3 right-3">
                  <span className="text-xs text-slate-500">Gemini 2.5</span>
                </div>
              </div>
              <p className="mt-2 text-xs text-slate-500 flex items-center gap-1">
                <MessageSquare className="w-3 h-3" />
                Describe how you want to change the image.
              </p>
            </div>

            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
                {error}
              </div>
            )}
            
            <div className="grid grid-cols-2 gap-3">
               <Button 
                onClick={handleEdit} 
                isLoading={isProcessing}
                className="w-full col-span-2"
                icon={<Wand2 className="w-4 h-4" />}
              >
                Generate Edit
              </Button>
            </div>
            
            <div className="pt-6 border-t border-slate-800">
               <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">Actions</h4>
               <div className="space-y-3">
                  <Button 
                    variant="secondary" 
                    onClick={handleUndo}
                    disabled={history.length <= 1 || isProcessing}
                    className="w-full justify-start"
                    icon={<Undo className="w-4 h-4" />}
                  >
                    Undo Last Change
                  </Button>
                  <Button 
                    variant="secondary" 
                    onClick={handleDownload}
                    className="w-full justify-start"
                    icon={<Download className="w-4 h-4" />}
                  >
                    Download Print File
                  </Button>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};