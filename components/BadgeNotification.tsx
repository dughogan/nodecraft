
import React from 'react';
import { Badge } from '../types';

interface BadgeNotificationProps {
    badge: Badge;
    onClose: () => void;
    type: 'UNLOCK' | 'VIEW';
}

export const BadgeNotification: React.FC<BadgeNotificationProps> = ({ badge, onClose, type }) => {
    return (
        <div className="fixed inset-0 flex items-center justify-center z-[120]">
            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-md animate-fade-in"></div>

            <div 
                onClick={(e) => e.stopPropagation()}
                className="relative bg-white/95 border-t-[6px] border-brand-accent p-10 rounded-[3rem] shadow-[0_40px_100px_rgba(0,0,0,0.25)] flex flex-col items-center gap-6 min-w-[380px] max-w-[440px] text-center pointer-events-auto transform animate-[popIn_0.4s_cubic-bezier(0.175,0.885,0.32,1.275)_forwards] overflow-hidden group"
            >
                {/* Refractive Glossy Overlay */}
                <div className="absolute inset-0 glossy-shine pointer-events-none opacity-40 z-0"></div>

                {/* Pulsing Energy Background */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140%] h-[140%] rounded-full border border-brand-accent/10 opacity-0 animate-[ping_2s_ease-out_infinite]"></div>
                
                {/* Icon Container with Depth */}
                <div className="text-7xl bg-white p-8 rounded-[2.5rem] border-2 border-slate-100 z-10 shadow-[0_15px_30px_rgba(0,0,0,0.1),inset_0_-4px_10px_rgba(0,0,0,0.05)] relative transform group-hover:scale-110 transition-transform duration-500">
                    <div className="absolute inset-0 glossy-shine rounded-[2.5rem]"></div>
                    {badge.icon}
                </div>
                
                <div className="z-10 flex flex-col gap-2 relative">
                    <div className="text-[10px] text-brand-accent font-black uppercase tracking-[0.6em] font-orbitron mb-2 opacity-80">
                        {type === 'UNLOCK' ? "CREDENTIAL ACQUIRED" : "CREDENTIAL LOG"}
                    </div>
                    
                    {/* FIXED: Switched from white to brand-text for readability */}
                    <h2 className="text-brand-text font-black text-4xl font-orbitron uppercase tracking-tighter leading-none mb-2">
                        {badge.name}
                    </h2>
                    
                    <div className="w-16 h-1 bg-brand-accent/20 mx-auto rounded-full my-1"></div>
                    
                    {/* FIXED: Enhanced contrast for description */}
                    <p className="text-brand-subtext text-lg font-sans font-medium leading-tight px-4 italic">
                        {badge.description}
                    </p>
                    
                    <div className="mt-6 text-[9px] uppercase tracking-[0.3em] text-brand-accent font-black border-2 border-brand-accent/10 px-6 py-2.5 rounded-full inline-block mx-auto bg-slate-50 shadow-inner">
                        {badge.conditionDescription}
                    </div>
                </div>

                {/* Footer Button - High Contrast Action */}
                <div className="z-10 w-full mt-6">
                    <button 
                        onClick={onClose}
                        className="w-full py-5 bg-brand-accent text-white font-black text-xl uppercase tracking-[0.2em] hover:bg-brand-text transition-all btn-cut-br shadow-[0_15px_30px_rgba(0,102,255,0.3)] relative overflow-hidden group/btn"
                    >
                        <div className="absolute inset-0 glossy-shine opacity-30 group-hover/btn:opacity-50"></div>
                        <span className="relative z-10">Accept Badge</span>
                    </button>
                </div>

                {/* Bottom Decorative Element */}
                <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-brand-accent/40 to-transparent"></div>
            </div>
        </div>
    );
};
