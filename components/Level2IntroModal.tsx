
import React from 'react';
import { audioManager } from '../utils/audio';

interface Level2IntroModalProps {
  onStart: () => void;
  onCancel: () => void;
}

export const Level2IntroModal: React.FC<Level2IntroModalProps> = ({ onStart, onCancel }) => {
  const handleStart = () => {
      audioManager.playPowerUp();
      onStart();
  };

  return (
    <div className="fixed inset-0 bg-white/20 backdrop-blur-md z-[90] flex items-center justify-center p-4 animate-fade-in font-orbitron">
      <div className="bg-white/95 w-full max-w-sm rounded-[2.5rem] border-t-[6px] border-brand-accent p-4 relative shadow-[0_40px_80px_rgba(0,0,0,0.3)] overflow-hidden">
        <div className="absolute inset-0 glossy-shine opacity-20 pointer-events-none"></div>
        
        <h2 className="text-2xl font-black text-brand-text mb-1 tracking-tighter uppercase relative z-10">Phase 2: Data Linkage</h2>
        <div className="text-brand-accent text-[9px] font-black uppercase tracking-[0.4em] mb-4 border-b-2 border-slate-100 pb-3 relative z-10">Manual Architecture Override</div>
        
        <div className="space-y-2 mb-4 font-sans text-brand-subtext font-medium relative z-10">
            <p className="text-sm leading-relaxed">
                Fundamental generation is complete. You must now master the flow of information across the neural network.
            </p>
            
            <div className="bg-slate-50/80 p-4 rounded-[2rem] border-2 border-brand-accent/10 shadow-inner">
                <h3 className="text-brand-accent font-black uppercase mb-1 font-orbitron text-[8px] tracking-[0.3em] opacity-70">Mission: Physical Cabling</h3>
                <p className="text-brand-text text-sm font-black mb-1 uppercase tracking-tight">
                    Automatic linking is disabled. You must physically connect nodes using data cables.
                </p>
                <p className="text-[10px] leading-relaxed text-brand-subtext">
                    Drag from an <strong>Output Port</strong> to a corresponding <strong>Input Port</strong>. Data must flow sequentially from Checkpoint through the Pipeline to the Decoder.
                </p>
            </div>

            <div className="bg-brand-cyan/5 p-4 rounded-[2rem] border-2 border-brand-cyan/10">
                <h3 className="text-brand-cyan font-black uppercase mb-1 font-orbitron text-[8px] tracking-[0.3em] opacity-70">New Tech: ControlNet</h3>
                <p className="text-[10px] leading-relaxed text-brand-subtext">
                    ControlNet provides spatial guidance. While text defines the <strong>subject</strong>, ControlNet forces the <strong>structure</strong> using a reference blueprint.
                </p>
            </div>
        </div>

        <div className="flex gap-4 relative z-10">
            <button 
                onClick={onCancel}
                className="px-6 py-4 text-brand-subtext font-black hover:text-brand-accent transition-colors uppercase text-[10px] tracking-[0.2em]"
            >
                Standby
            </button>
            <button 
                onClick={handleStart}
                className="flex-grow px-8 py-4 bg-brand-accent text-white text-lg font-black hover:bg-brand-text transition-all btn-cut-br uppercase tracking-[0.1em] shadow-[0_15px_30px_rgba(0,102,255,0.2)] relative overflow-hidden group"
            >
                <div className="absolute inset-0 glossy-shine opacity-30"></div>
                <span className="relative z-10">Initialize Workflow</span>
            </button>
        </div>
      </div>
    </div>
  );
};
