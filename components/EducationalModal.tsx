
import React, { useState } from 'react';
import { NodeDefinition } from '../types';

interface EducationalModalProps {
  node: NodeDefinition;
  onClose: () => void;
}

export const EducationalModal: React.FC<EducationalModalProps> = ({ node, onClose }) => {
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'CONTROLS'>('OVERVIEW');
  const hasControls = !!node.controlsExplanation;

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-fade-in font-orbitron">
      <div className="bg-brand-panel w-full max-w-lg rounded-2xl border-2 border-brand-accent shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="bg-brand-accent p-4 flex justify-between items-center flex-shrink-0">
            <h2 className="text-white font-black text-lg uppercase tracking-wider">Node Specifications</h2>
        </div>

        {/* Node Icon & Title */}
        <div className="p-6 flex-shrink-0 border-b border-brand-border bg-slate-50">
            <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-white border border-brand-accent/30 rounded-xl flex items-center justify-center text-3xl shadow-sm">
                    ⚙️
                </div>
                <div>
                    <h3 className="text-xl text-brand-text font-black uppercase tracking-tight">{node.name}</h3>
                    <span className="text-brand-accent text-[10px] font-black uppercase tracking-[0.2em]">Neural Component</span>
                </div>
            </div>
        </div>

        {/* Tabs */}
        {hasControls && (
            <div className="flex border-b border-brand-border bg-white flex-shrink-0">
                <button 
                    onClick={() => setActiveTab('OVERVIEW')}
                    className={`flex-1 py-3 text-xs font-black uppercase tracking-widest transition-all
                        ${activeTab === 'OVERVIEW' ? 'bg-slate-50 text-brand-accent border-b-4 border-brand-accent' : 'text-slate-400 hover:text-brand-text hover:bg-slate-50'}
                    `}
                >
                    Overview
                </button>
                <button 
                    onClick={() => setActiveTab('CONTROLS')}
                    className={`flex-1 py-3 text-xs font-black uppercase tracking-widest transition-all
                        ${activeTab === 'CONTROLS' ? 'bg-slate-50 text-brand-cyan border-b-4 border-brand-cyan' : 'text-slate-400 hover:text-brand-text hover:bg-slate-50'}
                    `}
                >
                    Internal Logic
                </button>
            </div>
        )}

        {/* Content Area */}
        <div className="p-8 overflow-y-auto flex-grow relative bg-white">
            {activeTab === 'OVERVIEW' ? (
                <div className="space-y-4 animate-fade-in">
                     <h4 className="text-brand-accent text-[10px] font-black uppercase tracking-widest mb-2">Functional Role</h4>
                     <p className="text-brand-subtext text-base leading-relaxed font-sans font-medium">
                        {node.educationalContent}
                    </p>
                </div>
            ) : (
                <div className="space-y-4 animate-fade-in">
                    <h4 className="text-brand-cyan text-[10px] font-black uppercase tracking-widest mb-2">Technical Parameters</h4>
                    <p className="text-brand-text text-base leading-relaxed font-sans font-medium bg-slate-50 p-5 rounded-xl border border-brand-border shadow-inner">
                        {node.controlsExplanation}
                    </p>
                    <p className="text-slate-400 text-[10px] italic font-sans mt-3">
                        * Values processed in latent space through the Stable Diffusion backbone.
                    </p>
                </div>
            )}
        </div>

        {/* Footer */}
        <div className="p-6 bg-slate-50 border-t border-brand-border flex justify-end flex-shrink-0">
            <button 
                onClick={onClose}
                className="px-8 py-3 bg-brand-accent text-white font-black hover:bg-brand-text transition-all btn-cut-br border-2 border-brand-accent hover:border-brand-text uppercase tracking-widest text-sm shadow-md"
            >
                Continue
            </button>
        </div>
      </div>
    </div>
  );
};
