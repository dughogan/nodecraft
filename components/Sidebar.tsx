
import React, { useRef, useState, useEffect } from 'react';
import { GameState, NodeType, Badge } from '../types';
import { NODE_DEFINITIONS, BADGES, WORKFLOW_ORDER } from '../constants';
import { LockClosedIcon, AcademicCapIcon, LightBulbIcon, ArrowRightIcon } from '@heroicons/react/24/solid';
import { audioManager } from '../utils/audio';

interface SidebarPropsWithUnlock {
    gameState: GameState;
    onOpenQuiz: () => void;
    onExit: () => void;
    onUnlockNode: (id: NodeType) => void;
    completedLevels: number[];
    onStartLevel2: () => void;
    onStartLevel3: () => void;
    onStartFinalExam: () => void;
    onDragStateChange: (node: NodeType | null) => void;
    onViewBadge: (badge: Badge) => void;
}

export const Sidebar: React.FC<SidebarPropsWithUnlock> = ({ 
    gameState, 
    onOpenQuiz, 
    onExit, 
    onUnlockNode, 
    completedLevels, 
    onStartLevel2, 
    onStartLevel3,
    onStartFinalExam,
    onDragStateChange,
    onViewBadge
}) => {
  const [activeTab, setActiveTab] = useState<'INVENTORY' | 'CREDENTIALS'>('INVENTORY');
  
  const inventoryNodes = WORKFLOW_ORDER
    .filter(type => {
        if (gameState.level === 1) return ![NodeType.LOAD_IMAGE, NodeType.CONTROLNET_LOADER, NodeType.CONTROLNET_APPLY, NodeType.IP_ADAPTER].includes(type);
        if (gameState.level === 2) return type !== NodeType.IP_ADAPTER;
        return true;
    })
    .map(type => NODE_DEFINITIONS[type]);

  const listRef = useRef<HTMLDivElement>(null);
  const [quizWarning, setQuizWarning] = useState<string | null>(null);

  const lockedNodes = inventoryNodes.filter(n => !gameState.unlockedNodes.includes(n.id)).sort((a, b) => a.cost - b.cost);
  const cheapestLockedCost = lockedNodes.length > 0 ? lockedNodes[0].cost : 0;
  const needsPoints = cheapestLockedCost > 0 && gameState.points < cheapestLockedCost;

  const handleDragStart = (e: React.DragEvent, nodeType: NodeType) => {
    e.dataTransfer.setData('nodeType', nodeType);
    onDragStateChange(nodeType);
    audioManager.playClick();
  };

  const handleUnlock = (id: NodeType) => {
      audioManager.playUnlock();
      onUnlockNode(id);
  }

  const handleQuiz = () => {
      if (gameState.unlockedNodes.length === 0) {
          audioManager.playClick();
          onOpenQuiz();
          return;
      }
      const visibleUnlocked = gameState.unlockedNodes.filter(id => inventoryNodes.some(n => n.id === id));
      const hasUnplaced = visibleUnlocked.some(id => !gameState.canvasNodes.includes(id));
      if (hasUnplaced) {
          audioManager.playClick();
          setQuizWarning("DEPLOY ACTIVE COMPONENT");
          setTimeout(() => setQuizWarning(null), 3000);
          return;
      }
      const affordableNode = inventoryNodes.find(n => !gameState.unlockedNodes.includes(n.id) && gameState.points >= n.cost);
      if (affordableNode) {
          audioManager.playClick();
          setQuizWarning("POINTS READY TO SPEND");
          setTimeout(() => setQuizWarning(null), 3000);
          return;
      }
      audioManager.playClick();
      onOpenQuiz();
  }
  
  const isCurrentLevelDone = completedLevels.includes(gameState.level);
  const showGoToLevel2 = gameState.level === 1 && isCurrentLevelDone;
  const showGoToLevel3 = gameState.level === 2 && isCurrentLevelDone;
  const showFinalExam = gameState.level === 3 && isCurrentLevelDone;

  return (
    <div className="w-80 bg-white/40 backdrop-blur-xl border-l border-white/60 flex flex-col h-full z-30 font-orbitron shadow-xl">
      <div className="p-8 border-b border-white/60 flex-shrink-0 relative overflow-hidden">
        {showFinalExam ? (
             <button 
                onClick={() => { audioManager.playClick(); onStartFinalExam(); }}
                className="w-full py-4 bg-brand-cta text-white font-black text-lg hover:brightness-110 transition-all btn-cut-br uppercase shadow-lg flex items-center justify-center gap-2 animate-pulse"
             >
                <AcademicCapIcon className="w-6 h-6"/>
                FINAL EXAM
             </button>
        ) : showGoToLevel3 || showGoToLevel2 ? (
             <button 
                onClick={() => { audioManager.playClick(); showGoToLevel3 ? onStartLevel3() : onStartLevel2(); }}
                className="w-full py-4 bg-brand-accent text-white font-black text-lg hover:brightness-110 transition-all btn-cut-br uppercase shadow-lg flex items-center justify-center gap-2 animate-bounce"
             >
                NEXT LEVEL
                <ArrowRightIcon className="w-6 h-6"/>
             </button>
        ) : (
            <>
                <div className="text-center mb-6">
                    {gameState.computeMultiplier > 1 && (
                        <div className="mb-2 inline-block px-3 py-1 rounded-full bg-brand-cyan/20 border border-brand-cyan text-[10px] text-brand-cyan font-black uppercase tracking-widest animate-pulse">
                            {gameState.computeMultiplier}x Compute Boost Active
                        </div>
                    )}
                    <h2 className="text-[10px] font-black text-brand-accent uppercase tracking-widest mb-1 opacity-60">Compute Balance</h2>
                    <div className="text-4xl text-brand-text font-black tracking-tighter">
                        {gameState.points} <span className="text-xs text-brand-subtext font-bold uppercase tracking-tight">PTS</span>
                    </div>
                </div>
                <button 
                    onClick={handleQuiz}
                    className={`w-full py-3 text-white text-sm font-black tracking-widest transition-all btn-cut-br uppercase shadow-md
                        ${needsPoints ? 'bg-brand-cta animate-pulse-fast' : 'bg-brand-accent hover:brightness-110'}
                    `}
                >
                    Earn Compute
                </button>
                {quizWarning && (
                    <div className="absolute inset-0 bg-white/90 backdrop-blur-sm z-20 flex flex-col items-center justify-center text-center p-4 border-b-4 border-brand-cyan animate-fade-in">
                        <div className="flex items-center gap-2 text-brand-cyan mb-1">
                            <LightBulbIcon className="w-5 h-5" />
                            <span className="font-black text-[10px] uppercase tracking-widest">Alert</span>
                        </div>
                        <p className="text-brand-text text-xs font-black tracking-wide uppercase">{quizWarning}</p>
                    </div>
                )}
            </>
        )}
      </div>

      <div className="flex bg-white/20 p-1 mx-4 my-2 rounded-xl border border-white/40">
          <button onClick={() => setActiveTab('INVENTORY')} className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest transition-all rounded-lg ${activeTab === 'INVENTORY' ? 'bg-white text-brand-accent shadow-sm' : 'text-brand-subtext hover:text-brand-text'}`}>
              Inventory
          </button>
          <button onClick={() => setActiveTab('CREDENTIALS')} className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest transition-all rounded-lg ${activeTab === 'CREDENTIALS' ? 'bg-white text-brand-cyan shadow-sm' : 'text-brand-subtext hover:text-brand-text'}`}>
              Badges
          </button>
      </div>

      <div className="flex-grow relative overflow-hidden flex flex-col min-h-0">
        <div ref={listRef} className="flex-grow overflow-y-auto px-6 py-4 space-y-4">
          {activeTab === 'INVENTORY' && inventoryNodes.map((node) => {
            const isUnlocked = gameState.unlockedNodes.includes(node.id);
            const isPlaced = gameState.canvasNodes.includes(node.id);
            const canUnlock = !isUnlocked && gameState.points >= node.cost;
            return (
              <div key={node.id} draggable={isUnlocked && !isPlaced} onDragStart={(e) => handleDragStart(e, node.id)} onDragEnd={() => onDragStateChange(null)}
                className={`p-4 border transition-all relative group shadow-sm rounded-2xl ${isPlaced ? 'opacity-30 bg-slate-100 grayscale cursor-not-allowed' : isUnlocked ? 'bg-white/80 border-white cursor-grab hover:shadow-md hover:-translate-y-1' : 'bg-white/40 border-dashed border-slate-300 opacity-60'}`}>
                <div className="flex justify-between items-center mb-2">
                  <span className={`font-black text-[11px] tracking-widest uppercase ${isUnlocked ? 'text-brand-text' : 'text-slate-400'}`}>{node.name}</span>
                  {isUnlocked ? (isPlaced ? <span className="text-[9px] text-brand-cyan font-black">ACTIVE</span> : <span className="text-[9px] text-brand-accent font-black">READY</span>) : (<span className="text-[9px] text-brand-accent font-black font-mono">{node.cost} PTS</span>)}
                </div>
                <p className={`text-[10px] font-sans leading-tight transition-colors ${isUnlocked ? 'text-brand-subtext' : 'text-slate-400'}`}>
                    {node.description}
                </p>
                {!isUnlocked && (
                  <div className="absolute inset-0 bg-white/60 flex flex-col items-center justify-center rounded-2xl z-10 backdrop-blur-[2px]">
                     <LockClosedIcon className="w-5 h-5 text-slate-400 mb-2" />
                     {canUnlock ? (
                        <button onClick={() => handleUnlock(node.id)} className="text-[9px] bg-brand-accent text-white font-black px-4 py-1.5 rounded-lg uppercase tracking-widest shadow-sm hover:brightness-110 transition-all">Unlock</button>
                     ) : (
                        <div className="text-[9px] text-slate-500 font-black tracking-widest px-3 py-1 bg-white/80 rounded-full border border-slate-200">{node.cost} PTS</div>
                     )}
                  </div>
                )}
              </div>
            );
          })}
          {activeTab === 'CREDENTIALS' && BADGES.map((badge) => {
              const earned = gameState.earnedBadges.includes(badge.id);
              return (
                  <div key={badge.id} onClick={() => earned && onViewBadge(badge)} className={`p-4 border rounded-2xl flex gap-4 transition-all relative group ${earned ? 'bg-white/80 border-brand-accent cursor-pointer hover:shadow-md' : 'bg-white/20 border-slate-200 opacity-40 grayscale cursor-not-allowed'}`}>
                      <div className={`text-3xl flex items-center justify-center w-12 h-12 rounded-xl bg-white shadow-inner ${earned ? 'group-hover:scale-110' : ''}`}>{badge.icon}</div>
                      <div className="flex-grow">
                          <div className={`text-[10px] font-black uppercase tracking-widest mb-1 ${earned ? 'text-brand-accent' : 'text-slate-400'}`}>{badge.name}</div>
                          <div className="text-[10px] text-brand-subtext font-sans leading-tight line-clamp-2">{badge.description}</div>
                      </div>
                  </div>
              );
          })}
        </div>
      </div>
      <div className="p-6 bg-white/40 border-t border-white/60">
        <button onClick={onExit} className="w-full py-3 bg-white/60 text-slate-500 hover:bg-brand-cta hover:text-white transition-all font-black text-[10px] tracking-[0.3em] btn-cut-br uppercase shadow-sm">End Session</button>
      </div>
    </div>
  );
};
