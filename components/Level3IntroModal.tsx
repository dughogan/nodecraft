
import React from 'react';
import { audioManager } from '../utils/audio';

interface Level3IntroModalProps {
  onStart: () => void;
  onCancel: () => void;
}

export const Level3IntroModal: React.FC<Level3IntroModalProps> = ({ onStart, onCancel }) => {
  return (
    <div className="fixed inset-0 bg-white/20 backdrop-blur-md z-[150] flex items-center justify-center p-4 animate-fade-in font-orbitron">
      <div className="bg-white w-full max-w-sm rounded-[2.5rem] border-t-[6px] border-brand-cyan p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute inset-0 glossy-shine opacity-20 pointer-events-none"></div>
        <h2 className="text-2xl font-black text-brand-text mb-1 uppercase tracking-tighter relative z-10">Phase 3: Style Alchemy</h2>
        <div className="text-brand-cyan text-[9px] font-black uppercase tracking-[0.4em] mb-4 border-b-2 border-slate-100 pb-3 relative z-10">Latent Weight Injection</div>
        
        <div className="space-y-4 mb-6 font-sans text-brand-subtext font-medium relative z-10">
            <p className="text-sm leading-relaxed">Structural control is optimized. Now, you will learn to inject <strong>high-level visual DNA</strong> directly into the latent processing stream.</p>
            
            <div className="bg-slate-50 p-6 rounded-[2rem] border-2 border-brand-cyan/20 shadow-inner">
                <h3 className="text-brand-cyan font-black uppercase mb-2 font-orbitron text-[8px] tracking-[0.3em] opacity-70">Module: IP-Adapter</h3>
                <p className="text-brand-text text-base font-black mb-1 italic uppercase tracking-tight">"The Visual Prompt"</p>
                <p className="text-[10px] leading-relaxed">
                    Text prompts are limited by language. IP-Adapter allows you to use a visual reference to steer the <strong>texture, lighting, and aesthetic</strong> of the output without changing the prompt.
                </p>
            </div>
        </div>
        
        <div className="flex gap-4 relative z-10">
            <button onClick={onCancel} className="px-6 py-4 text-brand-subtext font-black hover:text-brand-text transition-colors uppercase text-[10px] tracking-[0.2em]">Abort</button>
            <button onClick={() => { audioManager.playPowerUp(); onStart(); }} className="flex-grow px-8 py-4 bg-brand-cyan text-white text-lg font-black hover:bg-brand-text transition-all btn-cut-br uppercase tracking-[0.1em] shadow-[0_15px_30px_rgba(6,182,212,0.2)] relative overflow-hidden group">
                <div className="absolute inset-0 glossy-shine opacity-30"></div>
                <span className="relative z-10">Engage Adapter</span>
            </button>
        </div>
      </div>
    </div>
  );
};
