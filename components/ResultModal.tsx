
import React from 'react';
import { audioManager } from '../utils/audio';
import { SparklesIcon } from '@heroicons/react/24/solid';

interface ResultModalProps {
  imageUrl: string;
  prompt: { adjective: string, subject: string };
  onClose: () => void;
}

export const ResultModal: React.FC<ResultModalProps> = ({ imageUrl, prompt, onClose }) => {
  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-6 font-orbitron">
      <div className="absolute inset-0 bg-brand-bg/60 backdrop-blur-2xl animate-fade-in"></div>
      
      <div className="relative w-full max-w-4xl bg-white/95 rounded-[3.5rem] shadow-[0_60px_120px_rgba(0,102,255,0.25)] border-t-[10px] border-brand-accent overflow-hidden flex flex-col md:flex-row transform animate-[popIn_0.6s_cubic-bezier(0.175,0.885,0.32,1.275)_forwards]">
        {/* Decorative Glossy Overlays */}
        <div className="absolute inset-0 glossy-shine opacity-30 pointer-events-none"></div>
        
        {/* Left: Image Container */}
        <div className="w-full md:w-3/5 p-8 relative">
            <div className="aspect-square bg-slate-100 rounded-[2.5rem] overflow-hidden shadow-inner border-2 border-white relative group">
                <img 
                    src={imageUrl} 
                    alt="AI Generated Result" 
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-1000"
                    onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000&auto=format&fit=crop';
                    }}
                />
                <div className="absolute inset-0 shadow-[inset_0_0_60px_rgba(0,0,0,0.1)] pointer-events-none"></div>
            </div>
        </div>

        {/* Right: Info & Actions */}
        <div className="w-full md:w-2/5 p-10 flex flex-col justify-between bg-slate-50/50 border-l border-white/80">
            <div>
                <div className="flex items-center gap-3 text-brand-accent mb-6">
                    <SparklesIcon className="w-6 h-6" />
                    <h2 className="text-[10px] font-black uppercase tracking-[0.5em]">Neural Synthesis Complete</h2>
                </div>

                <h1 className="text-4xl font-black text-brand-text mb-8 uppercase tracking-tighter leading-none">
                    Output <br/><span className="text-brand-accent">Stabilized</span>
                </h1>

                <div className="space-y-6 mb-10">
                    <div className="p-6 bg-white border-2 border-brand-accent/10 rounded-[2rem] shadow-sm">
                        <label className="text-[9px] font-black text-brand-accent/60 uppercase tracking-widest block mb-2">Base Prompt</label>
                        <p className="text-xl font-black text-brand-text uppercase tracking-tight italic">
                            "{prompt.adjective} {prompt.subject}"
                        </p>
                    </div>
                    
                    <div className="flex gap-3">
                        <div className="flex-1 p-4 bg-white/60 rounded-2xl border border-white text-center">
                            <div className="text-[8px] font-black text-slate-400 uppercase mb-1">Denoise Steps</div>
                            <div className="text-lg font-black text-brand-text">25</div>
                        </div>
                        <div className="flex-1 p-4 bg-white/60 rounded-2xl border border-white text-center">
                            <div className="text-[8px] font-black text-slate-400 uppercase mb-1">CFG Scale</div>
                            <div className="text-lg font-black text-brand-text">7.5</div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="space-y-4">
                <button 
                    onClick={() => { audioManager.playClick(); onClose(); }}
                    className="w-full py-5 bg-brand-accent text-white font-black text-sm uppercase tracking-[0.2em] btn-cut-br hover:brightness-110 transition-all shadow-2xl flex items-center justify-center group relative overflow-hidden"
                >
                    <div className="absolute inset-0 glossy-shine opacity-20"></div>
                    <span className="relative z-10">Return to Workflow</span>
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};
