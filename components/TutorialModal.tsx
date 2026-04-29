
import React from 'react';
import { audioManager } from '../utils/audio';

interface TutorialModalProps {
  onClose: () => void;
}

export const TutorialModal: React.FC<TutorialModalProps> = ({ onClose }) => {
  const handleClose = () => {
      audioManager.playClick();
      onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[80] flex items-center justify-center p-4 animate-fade-in font-orbitron">
      <div className="bg-white/95 w-full max-w-lg rounded-[3rem] border-t-[8px] border-brand-accent p-12 text-center relative overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.3)]">
        <div className="absolute inset-0 glossy-shine opacity-20 pointer-events-none"></div>
        
        <h2 className="text-4xl font-black text-brand-text mb-8 tracking-tighter uppercase leading-none relative z-10">Mission Briefing</h2>
        
        <div className="space-y-8 mb-12 relative z-10">
            <div className="border-2 border-brand-accent/10 p-8 bg-slate-50/50 rounded-[2rem] shadow-inner">
                <p className="text-xl text-brand-text font-black mb-3 uppercase tracking-widest">
                    Build the Neural Pipeline
                </p>
                <div className="w-20 h-1.5 bg-brand-accent mx-auto rounded-full opacity-30"></div>
            </div>
            
            <div className="grid grid-cols-3 gap-4 px-4">
                <div className="flex flex-col items-center text-center p-4 bg-white/60 rounded-2xl border border-brand-accent/20">
                    <div className="w-12 h-12 rounded-full bg-brand-accent/10 flex items-center justify-center mb-3">
                        <span className="text-2xl">🤔</span>
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-brand-text">Answer Ethics</span>
                </div>
                <div className="flex flex-col items-center text-center p-4 bg-white/60 rounded-2xl border border-brand-accent/20">
                    <div className="w-12 h-12 rounded-full bg-brand-accent/10 flex items-center justify-center mb-3">
                        <span className="text-2xl">💎</span>
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-brand-text">Earn Compute</span>
                </div>
                <div className="flex flex-col items-center text-center p-4 bg-white/60 rounded-2xl border border-brand-accent/20">
                    <div className="w-12 h-12 rounded-full bg-brand-accent/10 flex items-center justify-center mb-3">
                        <span className="text-2xl">🔌</span>
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-brand-text">Deploy Nodes</span>
                </div>
            </div>
        </div>

        <button 
            onClick={handleClose}
            className="w-full px-10 py-6 bg-brand-accent text-white text-2xl font-black hover:bg-brand-text transition-all btn-cut-br uppercase tracking-[0.2em] shadow-[0_20px_40px_rgba(0,102,255,0.3)] relative group overflow-hidden"
        >
            <div className="absolute inset-0 glossy-shine opacity-30"></div>
            <span className="relative z-10">Start Mission</span>
        </button>
      </div>
    </div>
  );
};
