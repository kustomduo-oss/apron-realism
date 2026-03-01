import React, { useRef } from 'react';

interface ImageUploaderProps {
  selectedFile: File | null;
  onFileSelect: (file: File) => void;
  previewUrl: string | null;
  label: string;
  subLabel: string;
  heightClass?: string;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ 
  selectedFile, 
  onFileSelect, 
  previewUrl, 
  label, 
  subLabel,
  heightClass = "h-64"
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <div 
      className={`relative w-full ${heightClass} rounded-2xl border-2 border-dashed border-slate-600 bg-slate-800/50 hover:bg-slate-800 hover:border-brand-500/50 transition-all cursor-pointer overflow-hidden group`}
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
    >
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleChange} 
        className="hidden" 
        accept="image/*"
      />
      
      {previewUrl ? (
        <div className="absolute inset-0 w-full h-full flex items-center justify-center bg-slate-900">
          <img src={previewUrl} alt="Preview" className="max-w-full max-h-full object-contain" />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
             <span className="bg-white/10 backdrop-blur-md text-white px-4 py-2 rounded-full text-sm font-medium border border-white/20">
               Click to change
             </span>
          </div>
        </div>
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6">
          <div className="w-12 h-12 rounded-full bg-slate-700/50 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
             <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-slate-400">
                <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
              </svg>
          </div>
          <p className="text-slate-300 font-medium">{label}</p>
          <p className="text-slate-500 text-sm mt-1">{subLabel}</p>
        </div>
      )}
    </div>
  );
};

export default ImageUploader;