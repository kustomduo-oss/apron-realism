import React, { useState } from 'react';
import { GenerationResult } from '../types';

interface ResultGridProps {
  results: GenerationResult[];
  originalImageUrl: string | null;
}

const ResultGrid: React.FC<ResultGridProps> = ({ results, originalImageUrl }) => {
  const [selectedImage, setSelectedImage] = useState<GenerationResult | null>(null);
  const [compareMode, setCompareMode] = useState<Record<string, boolean>>({});
  const [lightboxCompare, setLightboxCompare] = useState(false);

  const toggleCompare = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCompareMode((prev: Record<string, boolean>) => ({ ...prev, [id]: !prev[id] }));
  };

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
        {results.map((result: GenerationResult) => {
          const isComparing = !!compareMode[result.id];
          const displayUrl = isComparing && originalImageUrl ? originalImageUrl : result.imageUrl;

          return (
            <div key={result.id} className="group relative rounded-2xl overflow-hidden bg-slate-900 shadow-xl border border-slate-700/50">
              <div
                className="aspect-square bg-slate-800 relative cursor-zoom-in"
                onClick={() => setSelectedImage(result)}
              >
                <img
                  src={displayUrl}
                  alt={isComparing ? 'Original 3D Render' : 'Generated Apron'}
                  className="w-full h-full object-cover transition-all duration-300"
                />

                {/* Before/After label */}
                <div className={`absolute top-2 left-2 text-[10px] font-bold px-2 py-1 rounded border backdrop-blur-sm transition-all ${
                  isComparing
                    ? 'bg-amber-500/80 text-white border-amber-400/30'
                    : 'bg-brand-500/80 text-white border-brand-400/30'
                }`}>
                  {isComparing ? 'BEFORE (3D)' : 'AFTER (Real)'}
                </div>

                <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-sm text-[10px] font-bold text-white px-2 py-1 rounded border border-white/10">
                  {result.resolution}
                </div>

                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-4 pointer-events-none">
                  <div className="pointer-events-auto flex gap-2 w-full">
                    <button
                      onClick={(e: React.MouseEvent) => { e.stopPropagation(); setSelectedImage(result); }}
                      className="bg-white/10 backdrop-blur-md hover:bg-white/20 text-white p-2 rounded-lg transition-colors border border-white/20"
                      title="Zoom"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607ZM10.5 7.5v6m3-3h-6" />
                      </svg>
                    </button>

                    {/* Before/After toggle */}
                    {originalImageUrl && (
                      <button
                        onClick={(e: React.MouseEvent) => toggleCompare(result.id, e)}
                        className={`backdrop-blur-md text-white px-3 py-2 rounded-lg transition-colors border text-xs font-bold flex items-center gap-1.5 ${
                          isComparing
                            ? 'bg-amber-500/80 hover:bg-amber-500 border-amber-400/30'
                            : 'bg-white/10 hover:bg-white/20 border-white/20'
                        }`}
                        title="Before/After 비교"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21 3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
                        </svg>
                        {isComparing ? 'After 보기' : 'Before 비교'}
                      </button>
                    )}

                    <a
                      href={result.imageUrl}
                      download={`apron-realism-${result.timestamp}.png`}
                      className="bg-brand-500/80 backdrop-blur-md hover:bg-brand-500 text-white p-2 rounded-lg transition-colors border border-white/20 ml-auto"
                      title="Download Image"
                      onClick={(e: React.MouseEvent) => e.stopPropagation()}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M12 12.75l-4.5-4.5m0 0 4.5-4.5M12 3v13.5" />
                      </svg>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Lightbox / Zoom Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4 backdrop-blur-xl animate-fade-in-down"
          onClick={() => { setSelectedImage(null); setLightboxCompare(false); }}
        >
          <div className="relative w-full h-full flex items-center justify-center overflow-hidden">

            {/* Side-by-side compare or single view */}
            {lightboxCompare && originalImageUrl ? (
              <div className="flex gap-4 max-w-full max-h-full items-center" onClick={(e: React.MouseEvent) => e.stopPropagation()}>
                <div className="flex flex-col items-center gap-2">
                  <span className="text-[11px] font-bold text-amber-400 bg-amber-400/10 px-3 py-1 rounded-full border border-amber-400/20">BEFORE — 3D Render</span>
                  <img src={originalImageUrl} alt="Original" className="max-h-[75vh] max-w-[45vw] object-contain rounded-lg shadow-2xl" />
                </div>
                <div className="flex flex-col items-center gap-2">
                  <span className="text-[11px] font-bold text-brand-400 bg-brand-400/10 px-3 py-1 rounded-full border border-brand-400/20">AFTER — Photorealistic</span>
                  <img src={selectedImage.imageUrl} alt="Generated" className="max-h-[75vh] max-w-[45vw] object-contain rounded-lg shadow-2xl" />
                </div>
              </div>
            ) : (
              <img
                src={selectedImage.imageUrl}
                alt="Full View"
                className="max-w-full max-h-full object-contain shadow-2xl rounded-sm"
                onClick={(e: React.MouseEvent) => e.stopPropagation()}
              />
            )}

            {/* Close Button */}
            <button
              onClick={() => { setSelectedImage(null); setLightboxCompare(false); }}
              className="absolute top-4 right-4 bg-white/10 hover:bg-white/20 text-white p-2 rounded-full backdrop-blur-md transition-colors border border-white/20"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Before/After toggle in lightbox */}
            {originalImageUrl && (
              <button
                onClick={(e: React.MouseEvent) => { e.stopPropagation(); setLightboxCompare((v: boolean) => !v); }}
                className={`absolute top-4 left-1/2 -translate-x-1/2 text-xs font-bold px-4 py-2 rounded-full backdrop-blur-md border transition-colors flex items-center gap-2 ${
                  lightboxCompare
                    ? 'bg-amber-500/80 text-white border-amber-400/30'
                    : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
                }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21 3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
                </svg>
                {lightboxCompare ? '단일 보기' : 'Before / After 비교'}
              </button>
            )}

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
