import React, { useCallback, useState } from 'react';
import { Upload, Image as ImageIcon, X } from 'lucide-react';

interface UploadZoneProps {
  onFileSelect: (base64: string) => void;
  currentFile: string | null;
  onClear: () => void;
}

export const UploadZone: React.FC<UploadZoneProps> = ({ onFileSelect, currentFile, onClear }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragging(true);
    } else if (e.type === "dragleave") {
      setIsDragging(false);
    }
  }, []);

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) return;
    
    const reader = new FileReader();
    reader.onloadend = () => {
      onFileSelect(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  }, [onFileSelect]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  if (currentFile) {
    return (
      <div className="relative group rounded-xl overflow-hidden border border-slate-700 bg-slate-800/50">
        <img 
          src={currentFile} 
          alt="Uploaded Logo" 
          className="w-full h-48 object-contain p-4 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] bg-slate-800"
        />
        <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <button 
            onClick={onClear}
            className="p-2 bg-red-500 rounded-full text-white hover:bg-red-600 transition-colors"
          >
            <X size={20} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      className={`
        relative h-48 border-2 border-dashed rounded-xl flex flex-col items-center justify-center text-center p-6 transition-all
        ${isDragging 
          ? 'border-indigo-500 bg-indigo-500/10' 
          : 'border-slate-600 hover:border-slate-500 hover:bg-slate-800/50'
        }
      `}
    >
      <input
        type="file"
        accept="image/*"
        onChange={handleChange}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
      />
      <div className="p-4 rounded-full bg-slate-800 mb-3">
        <Upload className={`w-6 h-6 ${isDragging ? 'text-indigo-400' : 'text-slate-400'}`} />
      </div>
      <p className="text-sm font-medium text-slate-200">
        Drop your logo here
      </p>
      <p className="text-xs text-slate-500 mt-1">
        PNG, JPG up to 5MB
      </p>
    </div>
  );
};