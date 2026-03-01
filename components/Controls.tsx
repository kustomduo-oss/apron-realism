import React from 'react';
import { ApronSettings } from '../types';
import { RESOLUTIONS, IMAGE_COUNTS } from '../constants';

interface ControlsProps {
  settings: ApronSettings;
  onChange: (settings: ApronSettings) => void;
  disabled: boolean;
}

const Controls: React.FC<ControlsProps> = ({ settings, onChange, disabled }) => {
  
  const updateSetting = <K extends keyof ApronSettings>(key: K, value: ApronSettings[K]) => {
    onChange({ ...settings, [key]: value });
  };

  return (
    <div className="space-y-6 bg-slate-800/50 p-5 rounded-2xl border border-slate-700/50 backdrop-blur-sm">
      
      {/* Resolution & Count Row */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">해상도 (Resolution)</label>
          <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-700">
            {RESOLUTIONS.map((res) => (
              <button
                key={res}
                onClick={() => updateSetting('resolution', res as any)}
                disabled={disabled}
                className={`flex-1 text-xs font-medium py-1.5 rounded-md transition-all ${
                  settings.resolution === res 
                    ? 'bg-brand-600 text-white shadow-sm' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {res}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">이미지 개수</label>
          <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-700">
            {IMAGE_COUNTS.map((num) => (
              <button
                key={num}
                onClick={() => updateSetting('numberOfImages', num)}
                disabled={disabled}
                className={`flex-1 text-xs font-medium py-1.5 rounded-md transition-all ${
                  settings.numberOfImages === num 
                    ? 'bg-indigo-600 text-white shadow-sm' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {num}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Prompt Editing Area */}
      <div className="space-y-2">
         <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              프롬프트 설정 (Prompt)
            </label>
            <span className="text-[10px] text-slate-500">원하는 스타일을 자유롭게 수정하세요</span>
         </div>
         
         <textarea
           value={settings.prompt}
           onChange={(e) => updateSetting('prompt', e.target.value)}
           disabled={disabled}
           placeholder="예: 거친 데님 질감, 따뜻한 자연광, 주방 배경 등 원하는 내용을 적어주세요..."
           className="w-full bg-slate-900/50 border border-slate-700 text-slate-300 rounded-lg p-3 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all text-sm h-48 resize-y leading-relaxed"
         />
      </div>

    </div>
  );
};

export default Controls;