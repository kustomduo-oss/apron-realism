import React, { useState, useEffect } from 'react';
import ImageUploader from './components/ImageUploader';
import Controls from './components/Controls';
import ResultGrid from './components/ResultGrid';
import { ApronSettings, GenerationResult } from './types';
import { DEFAULT_SETTINGS } from './constants';
import { generateApronImages } from './services/geminiService';

const App: React.FC = () => {
  // State for Target Image (3D Render)
  const [targetFile, setTargetFile] = useState<File | null>(null);
  const [targetPreviewUrl, setTargetPreviewUrl] = useState<string | null>(null);

  const [settings, setSettings] = useState<ApronSettings>(DEFAULT_SETTINGS);
  const [results, setResults] = useState<GenerationResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [progressMessage, setProgressMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  // State to track API connection status
  const [isApiKeyConnected, setIsApiKeyConnected] = useState<boolean>(
    !!(process.env.API_KEY || localStorage.getItem('gemini_api_key'))
  );

  // API Key Modal state
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');

  // Check for API key connection on mount
  useEffect(() => {
    const checkApiKeyStatus = async () => {
      const aistudio = (window as any).aistudio;
      if (aistudio?.hasSelectedApiKey) {
        const hasKey = await aistudio.hasSelectedApiKey();
        if (hasKey) {
          setIsApiKeyConnected(true);
        }
      } else if (process.env.API_KEY) {
        setIsApiKeyConnected(true);
      }
    };
    checkApiKeyStatus();
  }, []);

  const handleTargetSelect = (file: File) => {
    setTargetFile(file);
    const url = URL.createObjectURL(file);
    setTargetPreviewUrl(url);
    // Clear previous results when new target is uploaded
    setResults([]);
    setError(null);
  };

  const handleChangeApiKey = async () => {
    const aistudio = (window as any).aistudio;
    if (aistudio?.openSelectKey) {
      await aistudio.openSelectKey();
      setIsApiKeyConnected(true);
      if (error === "PERMISSION_DENIED") {
        setError(null);
      }
    } else {
      // Show manual API key input modal
      setApiKeyInput(localStorage.getItem('gemini_api_key') || '');
      setShowApiKeyModal(true);
    }
  };

  const handleSaveApiKey = () => {
    const trimmed = apiKeyInput.trim();
    if (trimmed) {
      localStorage.setItem('gemini_api_key', trimmed);
      setIsApiKeyConnected(true);
      if (error === "PERMISSION_DENIED") {
        setError(null);
      }
    } else {
      localStorage.removeItem('gemini_api_key');
      setIsApiKeyConnected(false);
    }
    setShowApiKeyModal(false);
  };

  const handleConvert = async () => {
    if (!targetFile) return;

    setIsLoading(true);
    setError(null);

    try {
      // Pass only target file and settings
      const generatedResults = await generateApronImages(targetFile, settings, setProgressMessage);
      
      if (generatedResults.length === 0) {
        setError("이미지 생성에 실패했습니다. (No results returned)");
      } else {
        setResults(generatedResults);
      }
    } catch (err: any) {
      console.error(err);
      
      if (err.message === "PERMISSION_DENIED") {
        setError("PERMISSION_DENIED");
      } else {
        // Show the actual error message if available
        const errorMessage = err.message || JSON.stringify(err);
        setError(`오류가 발생했습니다: ${errorMessage}`);
      }
    } finally {
      setIsLoading(false);
      setProgressMessage('');
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 pb-20 font-sans text-slate-100">
      {/* API Key Modal */}
      {showApiKeyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 w-full max-w-md mx-4 shadow-2xl">
            <h2 className="text-lg font-bold text-white mb-1">API Key 입력</h2>
            <p className="text-xs text-slate-400 mb-4">
              Google Gemini API Key를 입력하세요.{' '}
              <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" className="text-brand-400 hover:underline">
                API Key 발급 →
              </a>
            </p>
            <input
              type="password"
              value={apiKeyInput}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setApiKeyInput(e.target.value)}
              onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => e.key === 'Enter' && handleSaveApiKey()}
              placeholder="AIza..."
              className="w-full bg-slate-900 border border-slate-600 focus:border-brand-500 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition-colors mb-4"
              autoFocus
            />
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowApiKeyModal(false)}
                className="px-4 py-2 text-sm text-slate-400 hover:text-white bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
              >
                취소
              </button>
              <button
                onClick={handleSaveApiKey}
                className="px-4 py-2 text-sm font-bold text-white bg-brand-600 hover:bg-brand-500 rounded-lg transition-colors"
              >
                저장
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Header */}
      <header className="bg-slate-900/80 backdrop-blur-md border-b border-slate-700 sticky top-0 z-50 transition-all">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-brand-500/20">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-white">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.53 16.122a3 3 0 0 0-5.78 1.128 2.25 2.25 0 0 1-2.4 2.245 4.5 4.5 0 0 0 8.4-2.245c0-.399-.078-.78-.22-1.128Zm0 0a15.998 15.998 0 0 0 3.388-1.62m-5.043-.025a15.994 15.994 0 0 1 1.622-3.395m3.42 3.42a15.995 15.995 0 0 0 4.764-4.648l3.876-5.814a1.151 1.151 0 0 0-1.597-1.597L14.146 6.32a15.996 15.996 0 0 0-4.649 4.763m3.42 3.42a6.776 6.776 0 0 0-3.42-3.42" />
              </svg>
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400">
              ApronRealism AI
            </h1>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={handleChangeApiKey}
              className="text-xs font-medium text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-2 group"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3 group-hover:text-brand-400 transition-colors">
                <path fillRule="evenodd" d="M8 7a5 5 0 113.61 4.804l-1.903 1.903A1 1 0 019 14H8v1a1 1 0 01-1 1H6v1a1 1 0 01-1 1H3a1 1 0 01-1-1v-2a1 1 0 01.293-.707L8.196 8.39A5.002 5.002 0 018 7zm5-3a.75.75 0 000 1.5A2.25 2.25 0 0115.25 7.75a.75.75 0 001.5 0A3.75 3.75 0 0013 4z" clipRule="evenodd" />
              </svg>
              API Key
            </button>
            {isApiKeyConnected ? (
               <span className="text-[10px] font-bold text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded-full border border-emerald-400/20 flex items-center gap-1.5">
                 <span className="relative flex h-1.5 w-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                  </span>
                 Connected
               </span>
            ) : (
               <span className="text-[10px] font-bold text-rose-400 bg-rose-400/10 px-2 py-1 rounded-full border border-rose-400/20">Missing Key</span>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Sidebar: Controls & Upload */}
          <div className="lg:col-span-4 space-y-8">
            {/* 1. Target Image */}
            <section>
              <h2 className="text-sm font-bold text-slate-200 mb-3 flex items-center gap-2 uppercase tracking-wide">
                <span className="flex items-center justify-center w-5 h-5 rounded-full bg-indigo-600 text-[10px] text-white font-bold">1</span>
                3D Target Render <span className="text-rose-400 text-[10px] normal-case ml-auto border border-rose-400/20 px-1.5 py-0.5 rounded bg-rose-400/5">Required</span>
              </h2>
              <ImageUploader 
                selectedFile={targetFile} 
                onFileSelect={handleTargetSelect} 
                previewUrl={targetPreviewUrl}
                label="3D 렌더링 이미지"
                subLabel="실사로 변환할 대상"
                heightClass="h-64"
              />
            </section>

            {/* 2. Controls */}
            <section>
               <h2 className="text-sm font-bold text-slate-200 mb-3 flex items-center gap-2 uppercase tracking-wide">
                 <span className="flex items-center justify-center w-5 h-5 rounded-full bg-slate-600 text-[10px] text-white font-bold">2</span>
                 Settings
               </h2>
               <Controls 
                 settings={settings} 
                 onChange={setSettings} 
                 disabled={isLoading} 
               />
            </section>

            <button
              onClick={handleConvert}
              disabled={!targetFile || isLoading || !isApiKeyConnected}
              className={`
                w-full py-4 rounded-xl font-bold text-lg shadow-lg transition-all duration-200 flex items-center justify-center gap-2
                ${!targetFile || isLoading || !isApiKeyConnected
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700' 
                  : 'bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white shadow-brand-500/25 hover:shadow-brand-500/40 hover:-translate-y-0.5'
                }
              `}
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Processing...
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z" />
                  </svg>
                  Generate Realism
                </>
              )}
            </button>
            {!isApiKeyConnected && (
              <p className="text-center text-xs text-rose-400/80 mt-2">
                * Please connect API Key to proceed
              </p>
            )}
          </div>

          {/* Right Main Content: Results */}
          <div className="lg:col-span-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white tracking-tight">Generated Result</h2>
              {isLoading && (
                <div className="flex items-center gap-2 text-sm text-brand-400 animate-pulse bg-brand-400/10 px-3 py-1 rounded-full">
                  <span className="w-2 h-2 bg-brand-400 rounded-full animate-ping"></span>
                  {progressMessage || 'Processing...'}
                </div>
              )}
            </div>
            
            <div className="bg-slate-800/20 border border-slate-700/50 rounded-3xl p-6 min-h-[600px] backdrop-blur-sm relative">
              {/* Background pattern */}
              <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '24px 24px' }}></div>

              {error === "PERMISSION_DENIED" ? (
                <div className="mb-6 p-5 bg-orange-500/10 border border-orange-500/20 rounded-xl text-orange-200 text-sm flex flex-col gap-4 animate-fade-in-down z-10 relative">
                   <div className="flex items-start gap-3">
                      <div className="p-2 bg-orange-500/20 rounded-full shrink-0">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-orange-400">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008h-.008v-.008Z" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <p className="font-bold text-orange-100 mb-1">Access Denied (403)</p>
                        <p className="opacity-80 leading-relaxed">
                          The current API Key does not have permission to use the selected model (Gemini 2.5/3.0).
                          <br />
                          This usually happens if you are using a free tier key for high-end models, or if the API is not enabled in your Google Cloud project.
                        </p>
                      </div>
                   </div>
                   <div className="flex justify-end">
                     <button 
                       onClick={handleChangeApiKey}
                       className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-lg text-sm font-bold transition-all shadow-lg shadow-orange-500/20 flex items-center gap-2"
                     >
                       <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                         <path fillRule="evenodd" d="M3 4.25A2.25 2.25 0 0 1 5.25 2h5.5A2.25 2.25 0 0 1 13 4.25v2a.75.75 0 0 1-1.5 0v-2a.75.75 0 0 0-.75-.75h-5.5a.75.75 0 0 0-.75.75v11.5c0 .414.336.75.75.75h5.5a.75.75 0 0 0 .75-.75v-2a.75.75 0 0 1 1.5 0v2A2.25 2.25 0 0 1 10.75 18h-5.5A2.25 2.25 0 0 1 3 15.75V4.25z" clipRule="evenodd" />
                         <path fillRule="evenodd" d="M19 10a.75.75 0 0 0-.75-.75H8.704l1.048-.943a.75.75 0 1 0-1.004-1.114l-2.5 2.25a.75.75 0 0 0 0 1.114l2.5 2.25a.75.75 0 1 0 1.004-1.114l-1.048-.943h9.546A.75.75 0 0 0 19 10z" clipRule="evenodd" />
                       </svg>
                       Select Valid API Key
                     </button>
                   </div>
                </div>
              ) : error && (
                <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-200 text-sm flex items-center gap-3 animate-fade-in-down">
                  <div className="p-2 bg-red-500/20 rounded-full">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-red-400">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008h-.008v-.008Z" />
                    </svg>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-bold mb-1">Error Occurred</span>
                    <span className="opacity-90">{error}</span>
                  </div>
                </div>
              )}
              
              <ResultGrid results={results} originalImageUrl={targetPreviewUrl} />
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;