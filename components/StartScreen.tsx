
import React, { useState } from 'react';
import { audioManager } from '../utils/audio';
import { Background } from './Background';

interface StartScreenProps {
  onStart: () => void;
  onOpenAdmin: () => void;
  completedLevels: number[];
  onLoadLevel: (level: 1 | 2 | 3) => void;
  onLoadMinigame: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({ onStart, onOpenAdmin, completedLevels, onLoadLevel, onLoadMinigame }) => {
  const [isStarting, setIsStarting] = useState(false);

  const handleStart = () => {
    setIsStarting(true);
    onStart();
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen w-screen bg-brand-bg relative overflow-hidden font-orbitron">
      {/* Moving Liquid Blobs for Refraction */}
      <div className="lava-blob w-[600px] h-[600px] bg-blue-300 top-[-10%] left-[-10%] animate-liquid-drift"></div>
      <div className="lava-blob w-[500px] h-[500px] bg-cyan-200 bottom-[-15%] right-[-5%] animate-liquid-drift" style={{animationDelay: '-8s'}}></div>
      <div className="lava-blob w-[400px] h-[400px] bg-blue-500 bottom-[20%] left-[20%] animate-liquid-drift" style={{animationDelay: '-15s'}}></div>

      <Background />

      <button onClick={onOpenAdmin} className="absolute top-8 right-8 p-3 z-50 liquid-glass !rounded-full shadow-lg hover:scale-110 transition-transform bg-white/60">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8 text-brand-accent">
          <path fillRule="evenodd" d="M11.078 2.25c-.917 0-1.699.663-1.85 1.567L9.05 4.889c-.02.12-.115.26-.297.348a7.493 7.493 0 00-.986.57c-.166.115-.334.126-.45.083L6.3 5.508a1.875 1.875 0 00-2.282.819l-.922 1.597a1.875 1.875 0 00.432 2.385l.84.692c.095.078.17.229.154.43a7.598 7.598 0 000 1.139c.015.2-.059.352-.153.43l-.841.692a1.875 1.875 0 00-.432 2.385l.922 1.597a1.875 1.875 0 002.282.819l1.019-.374c.115-.043.283-.031.45.082.312.214.641.405.985.57.182.088.277.228.297.35l.178 1.071c.151.904.933 1.567 1.85 1.567h1.844c.916 0 1.699-.663 1.85-1.567l.178-1.072c.02-.12.114-.26.297-.349.344-.165.673-.356.985-.57.167-.114.335-.125.45-.082l1.02.374a1.875 1.875 0 002.282-.819l.923-1.597a1.875 1.875 0 00-.432-2.385l-.84-.692c-.095.078.17.229.154.43a7.614 7.614 0 000-1.139c-.016-.2.059-.352.153-.43l.84-.692c.708-.582.891-1.59.433-2.385l-.922-1.597a1.875 1.875 0 00-2.282-.819l-1.02.374c-.114.043-.282.031-.449-.083a7.49 7.49 0 00-.985-.57c-.183-.087-.277-.227-.297-.348l-.179-1.072a1.875 1.875 0 00-1.85-1.567h-1.843zM12 15.75a3.75 3.75 0 100-7.5 3.75 3.75 0 000 7.5z" clipRule="evenodd" />
        </svg>
      </button>

      <div className={`z-10 text-center transition-all duration-1000 liquid-glass p-16 md:p-24 shadow-[0_40px_100px_rgba(0,102,255,0.15)] relative ${isStarting ? 'scale-110 opacity-0 pointer-events-none' : 'animate-fade-in-up'}`}>
        {/* Specular Highlight Overlay */}
        <div className="absolute inset-0 glossy-shine opacity-30"></div>
        
        <div className="flex flex-col items-center mb-8 relative z-10">
            <span className="text-brand-accent text-sm md:text-base font-black tracking-[0.6em] uppercase mb-3 opacity-60">Groove Jones Presents</span>
            <div className="h-1.5 w-24 bg-brand-accent rounded-full opacity-20"></div>
        </div>
        <h1 className="text-7xl md:text-9xl font-black text-brand-text tracking-tighter mb-4 leading-none relative z-10">
          NODE<span className="text-brand-accent drop-shadow-[0_0_15px_rgba(0,102,255,0.3)]">CRAFT</span>
        </h1>
        <p className="text-sm md:text-lg text-brand-subtext mb-16 max-w-xl mx-auto font-orbitron tracking-[0.4em] font-medium uppercase leading-relaxed relative z-10">
          An Ethics powered<br/>Generative AI Simulator
        </p>

        <div className={`transition-all duration-700 relative z-10 ${isStarting ? 'scale-150' : 'mt-0'}`}>
          <button 
            onClick={handleStart} 
            disabled={isStarting} 
            className={`group relative inline-flex items-center justify-center px-16 py-7 text-2xl font-black transition-all duration-500 focus:outline-none btn-cut-br shadow-[0_15px_40px_rgba(255,69,0,0.3)] ${isStarting ? 'bg-white text-brand-bg opacity-0' : 'bg-brand-cta text-white hover:bg-brand-text hover:shadow-[0_20px_60px_rgba(0,0,0,0.2)] active:translate-y-1'}`}
          >
              <span className={`relative tracking-[0.3em] uppercase ${isStarting ? 'animate-pulse' : ''}`}>
                  {isStarting ? "LINKING..." : "INITIALIZE"}
              </span>
          </button>

          {completedLevels.length > 0 && !isStarting && (
              <div className="flex justify-center gap-6 mt-12">
                  {[1, 2, 3].map(l => completedLevels.includes(l) && (
                      <button key={l} onClick={() => onLoadLevel(l as any)} className="px-8 py-3 liquid-glass !bg-white/50 !rounded-2xl font-black uppercase text-[11px] tracking-[0.2em] text-brand-subtext hover:text-brand-accent shadow-md transition-all hover:-translate-y-1">
                          Phase {l}
                      </button>
                  ))}
                  {completedLevels.includes(3) && (
                      <button onClick={onLoadMinigame} className="px-8 py-3 liquid-glass !bg-brand-cyan/20 !rounded-2xl font-black uppercase text-[11px] tracking-[0.2em] text-brand-cyan hover:text-white shadow-[0_0_15px_#0891B2] transition-all hover:-translate-y-1 hover:bg-brand-cyan/40">
                          LoRA Mini-Game
                      </button>
                  )}
              </div>
          )}
        </div>
      </div>

      {!isStarting && (
        <div className="absolute bottom-12 flex flex-col items-center gap-4">
            <div className="liquid-glass !px-8 !py-2 !rounded-full !bg-white/20 border-white/40 shadow-sm">
                <span className="text-brand-subtext text-[10px] font-black tracking-[0.6em] uppercase">NEURAL v2.5 CORE</span>
            </div>
            <div className="flex gap-3">
                {[...Array(5)].map((_, i) => <div key={i} className="w-2 h-2 rounded-full bg-brand-accent/15"></div>)}
            </div>
        </div>
      )}
    </div>
  );
};
