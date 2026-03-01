import React, { useState } from 'react';
import { GenerationResult } from '../types';

interface ResultGridProps {
  results: GenerationResult[];
}

const ResultGrid: React.FC<ResultGridProps> = ({ results }) => {
  const [selectedImage, setSelectedImage] = useState<GenerationResult | null>(null);

  if (results.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-slate-500 min-h-[500px]">
        <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 opacity-50">
                <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
            </svg>
        </div>
        <p className="font-medium">No results yet</p>
        <p className="text-sm mt-1 opacity-70">Upload a 3D render and click generate</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in-down">
        {results.map((result) => (
          <div key={result.id} className="group relative rounded-2xl overflow-hidden bg-slate-900 shadow-xl border border-slate-700/50">
            <div 
                className="aspect-square bg-slate-800 relative cursor-zoom-in"
                onClick={() => setSelectedImage(result)}
            >
              <img 
                src={result.imageUrl} 
                alt="Generated Apron" 
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-sm text-[10px] font-bold text-white px-2 py-1 rounded border border-white/10">
                {result.resolution}
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-4 pointer-events-none">
                  <div className="pointer-events-auto flex gap-2 w-full">
                    <button 
                        onClick={(e) => { e.stopPropagation(); setSelectedImage(result); }}
                        className="bg-white/10 backdrop-blur-md hover:bg-white/20 text-white p-2 rounded-lg transition-colors border border-white/20"
                        title="Zoom"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                             <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607ZM10.5 7.5v6m3-3h-6" />
                        </svg>
                    </button>
                    <a 
                    href={result.imageUrl} 
                    download={`apron-realism-${result.timestamp}.png`}
                    className="bg-brand-500/80 backdrop-blur-md hover:bg-brand-500 text-white p-2 rounded-lg transition-colors border border-white/20 ml-auto"
                    title="Download Image"
                    onClick={(e) => e.stopPropagation()}
                    >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M12 12.75l-4.5-4.5m0 0 4.5-4.5M12 3v13.5" />
                    </svg>
                    </a>
                  </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Lightbox / Zoom Modal */}
      {selectedImage && (
        <div 
            className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4 backdrop-blur-xl animate-fade-in-down"
            onClick={() => setSelectedImage(null)}
        >
            <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
                <img 
                    src={selectedImage.imageUrl} 
                    alt="Full View" 
                    className="max-w-full max-h-full object-contain shadow-2xl rounded-sm"
                    onClick={(e) => e.stopPropagation()} 
                />
                
                {/* Close Button */}
                <button 
                    onClick={() => setSelectedImage(null)}
                    className="absolute top-4 right-4 bg-white/10 hover:bg-white/20 text-white p-2 rounded-full backdrop-blur-md transition-colors border border-white/20"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                    </svg>
                </button>

                {/* Info Chip */}
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-black/50 backdrop-blur-md border border-white/10 px-4 py-2 rounded-full text-white/80 text-sm font-mono flex gap-4">
                    <span>{selectedImage.resolution}</span>
                    <span className="opacity-50">|</span>
                    <span>{new Date(selectedImage.timestamp).toLocaleTimeString()}</span>
                </div>
            </div>
        </div>
      )}
    </>
  );
};

export default ResultGrid;