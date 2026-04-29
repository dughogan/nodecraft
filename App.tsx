
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { AppState, GameState, NodeType, EthicalQuestion, Connection, Career, Badge } from './types';
import { NODE_DEFINITIONS, BADGES, WORKFLOW_ORDER, GENERATED_IMAGES } from './constants';
import { StartScreen } from './components/StartScreen';
import { GameCanvas } from './components/GameCanvas';
import { Sidebar } from './components/Sidebar';
import { AdminPanel } from './components/AdminPanel';
import { QuizModal } from './components/QuizModal';
import { EducationalModal } from './components/EducationalModal';
import { InactivityMonitor } from './components/InactivityMonitor';
import { TutorialModal } from './components/TutorialModal';
import { Level2IntroModal } from './components/Level2IntroModal';
import { Level3IntroModal } from './components/Level3IntroModal';
import { FinalExamModal } from './components/FinalExamModal';
import { BadgeNotification } from './components/BadgeNotification';
import { ResultModal } from './components/ResultModal';
import { LoraTrainerMiniGame } from './components/LoraTrainerMiniGame';
import { audioManager } from './utils/audio';

const ConfettiBurst = ({ x, y }: { x: number, y: number }) => {
    const pieces = useMemo(() => {
        const brandColors = [
            '#0066FF', // Electric blue
            '#0891B2', // Cyan
            '#FF4500', // Orange-red
            '#1E293B', // Slate
            '#64748B', // Slate Light
            '#FFFFFF'  // Energy
        ];
        
        // Increased from 150 to 350 for a screen-filling effect
        return Array.from({ length: 350 }).map((_, i) => ({
            id: i,
            angle: Math.random() * Math.PI * 2,
            distance: 200 + Math.random() * 1200, // Wider dispersion
            width: 10 + Math.random() * 18,
            height: 6 + Math.random() * 8,
            color: brandColors[Math.floor(Math.random() * brandColors.length)],
            delay: Math.random() * 0.4,
            rotationX: Math.random() * 1440,
            rotationY: Math.random() * 1440,
        }));
    }, []);

    return (
        <div className="fixed inset-0 z-[200] pointer-events-none overflow-hidden">
            <div className="absolute" style={{ left: x, top: y }}>
                {pieces.map(p => (
                    <div 
                        key={p.id}
                        className="absolute animate-confetti-burst"
                        style={{
                            width: `${p.width}px`,
                            height: `${p.height}px`,
                            backgroundColor: p.color,
                            boxShadow: `0 0 15px ${p.color}66`,
                            '--tx': `${Math.cos(p.angle) * p.distance}px`,
                            '--ty': `${Math.sin(p.angle) * p.distance + 400}px`,
                            '--rx': `${p.rotationX}deg`,
                            '--ry': `${p.rotationY}deg`,
                            animationDelay: `${p.delay}s`,
                        } as React.CSSProperties}
                    />
                ))}
            </div>
        </div>
    );
};

const BootTransition = ({ isVisible }: { isVisible: boolean }) => {
    const [phase, setPhase] = useState<'IDLE' | 'SCANNING' | 'CONVERGENCE' | 'FINISHED'>('IDLE');
    const [log, setLog] = useState<string>("SYSTEM IDLE");
    
    useEffect(() => {
        if (isVisible) {
            setPhase('SCANNING');
            setLog("INITIALIZING NEURAL LINK...");
            setTimeout(() => {
                setPhase('CONVERGENCE');
                setLog("MAPPING LATENT TOPOLOGY...");
            }, 800);
            setTimeout(() => {
                setLog("DEBIASING DATASETS...");
            }, 1600);
            setTimeout(() => {
                setLog("GROOVE JONES ENGINE READY.");
            }, 2400);
        } else {
            setPhase('FINISHED');
        }
    }, [isVisible]);

    if (!isVisible && phase === 'FINISHED') return null;

    return (
        <div className="fixed inset-0 z-[500] bg-brand-bg flex items-center justify-center overflow-hidden font-orbitron">
            <div className="absolute inset-0 grid-bg opacity-40"></div>
            
            {phase === 'CONVERGENCE' && Array.from({ length: 40 }).map((_, i) => (
                <div 
                    key={i}
                    className="absolute w-2 h-2 bg-brand-accent rounded-full animate-data-packet"
                    style={{
                        left: '50%',
                        top: '50%',
                        '--dx': `${(Math.random() - 0.5) * 2000}px`,
                        '--dy': `${(Math.random() - 0.5) * 2000}px`,
                        animationDelay: `${Math.random() * 2}s`
                    } as React.CSSProperties}
                />
            ))}

            <div className="absolute left-0 w-full h-[4px] bg-brand-accent shadow-[0_0_20px_rgba(0,102,255,0.4)] animate-system-scan pointer-events-none"></div>
            
            <div className="z-10 text-center flex flex-col items-center gap-6 bg-white/60 backdrop-blur-xl p-12 rounded-3xl border border-white shadow-2xl">
                <div className="relative">
                    <div className="w-40 h-40 border-8 border-dashed border-brand-accent/30 rounded-full animate-[spin_6s_linear_infinite]"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-8 h-8 bg-brand-accent animate-ping rounded-full"></div>
                    </div>
                </div>
                
                <div className="flex flex-col gap-3">
                    <div className="text-brand-accent font-black text-xl tracking-[0.4em] uppercase animate-glitch-text">{log}</div>
                    <div className="text-xs text-brand-text uppercase tracking-widest font-mono font-bold">
                        Architecture V2.5-Flash-Pro // Groove Jones Game Jam
                    </div>
                </div>

                <div className="w-80 h-2.5 bg-slate-200 rounded-full mt-6 relative overflow-hidden">
                    <div className="absolute top-0 left-0 h-full bg-brand-accent animate-[flow_2s_linear_infinite]" style={{ width: '100%' }}></div>
                </div>
            </div>

            <div className="absolute top-12 left-12 border-l-4 border-t-4 border-brand-accent w-20 h-20 opacity-20"></div>
            <div className="absolute bottom-12 right-12 border-r-4 border-b-4 border-brand-accent w-20 h-20 opacity-20"></div>
        </div>
    );
};

const INITIAL_GAME_STATE: GameState = {
  level: 1,
  points: 0,
  totalCorrect: 0,
  totalWrong: 0,
  unlockedNodes: [],
  canvasNodes: [],
  connections: [],
  usedQuestionIds: [],
  usedTechnicalQuestionIds: [],
  selectedImage: null,
  selectedAdapterStyle: null,
  earnedBadges: [],
  promptWords: { adjective: '', subject: '', negative: [] },
  computeMultiplier: 1,
  loraProgress: 0
};

interface AppWithDragging extends AppState {
    draggingNode: NodeType | null;
}

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [appState, setAppState] = useState<AppWithDragging>({
    screen: 'START', isAdminOpen: false, activeEducationalNode: null,
    gameData: { questions: [], technicalQuestions: [], careers: [] },
    gameState: { ...INITIAL_GAME_STATE }, completedLevels: [], lastActive: Date.now(), isDevMode: false,
    draggingNode: null
  });
  const [activeMiniGame, setActiveMiniGame] = useState<1 | 2 | null>(null);
  const [showQuiz, setShowQuiz] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);
  const [showLevel2Intro, setShowLevel2Intro] = useState(false);
  const [showLevel3Intro, setShowLevel3Intro] = useState(false);
  const [showFinalExam, setShowFinalExam] = useState(false);
  const [justEarnedBadge, setJustEarnedBadge] = useState<Badge | null>(null);
  const [badgeModalType, setBadgeModalType] = useState<'UNLOCK' | 'VIEW'>('UNLOCK');
  const [prevBadgeCount, setPrevBadgeCount] = useState(0);
  const [isBooting, setIsBooting] = useState(false);
  
  const [isExploding, setIsExploding] = useState(false);
  const [explosionOrigin, setExplosionOrigin] = useState({ x: 0, y: 0 });
  const [currentResultImage, setCurrentResultImage] = useState<string | null>(null);

  useEffect(() => {
    fetch('./game_data.json')
      .then(r => {
        if (!r.ok) throw new Error("Data not found");
        return r.json();
      })
      .then(data => {
        setAppState(prev => ({ ...prev, gameData: data }));
        setIsLoading(false);
      })
      .catch(err => {
        console.warn("Using fallback game data", err);
        setIsLoading(false);
      });
  }, []);

  useEffect(() => {
    setAppState(prev => {
      const newBadges = [...prev.gameState.earnedBadges];
      const unlocked = prev.gameState.unlockedNodes;
      const { totalCorrect, totalWrong } = prev.gameState;
      const add = (id: string) => { if(!newBadges.includes(id)) newBadges.push(id); };
      
      if (unlocked.includes(NodeType.KSAMPLER)) add('badge_neural_architect');
      if (unlocked.includes(NodeType.VAE_DECODE)) add('badge_data_decoder');
      if (unlocked.includes(NodeType.IP_ADAPTER)) add('badge_style_alchemist');
      if (unlocked.includes(NodeType.CONTROLNET_APPLY)) add('badge_visual_controller');
      if (unlocked.includes(NodeType.CLIP_POS) && unlocked.includes(NodeType.CLIP_NEG)) add('badge_prompt_master');

      if (totalCorrect >= 5 && totalWrong === 0) add('badge_ethics_guardian');
      if (prev.completedLevels.includes(1)) {
          add('badge_pipeline_integrator');
          if (totalWrong === 0) add('badge_prompt_master');
      }
      if (prev.completedLevels.includes(2)) {
          add('badge_data_decoder');
          if (totalWrong < 3) add('badge_neural_architect');
          if (totalWrong < 2) add('badge_visual_controller');
      }
      if (prev.completedLevels.includes(3)) {
          add('badge_general_ai');
          add('badge_style_alchemist');
      }
      
      if (prev.gameState.earnedBadges.length !== newBadges.length) {
          return { ...prev, gameState: { ...prev.gameState, earnedBadges: newBadges }};
      }
      return prev;
    });
  }, [appState.gameState.unlockedNodes, appState.completedLevels, appState.gameState.totalCorrect, appState.gameState.totalWrong]);

  useEffect(() => {
    if (appState.gameState.earnedBadges.length > prevBadgeCount) {
      const badgeId = appState.gameState.earnedBadges[appState.gameState.earnedBadges.length - 1];
      const badge = BADGES.find(b => b.id === badgeId);
      if (badge) { 
          setBadgeModalType('UNLOCK');
          setJustEarnedBadge(badge); 
          audioManager.playBadgeWin(); 
      }
    }
    setPrevBadgeCount(appState.gameState.earnedBadges.length);
  }, [appState.gameState.earnedBadges, prevBadgeCount]);

  const cheapestLockedCost = useMemo(() => {
      const level = appState.gameState.level;
      const relevantNodes = WORKFLOW_ORDER.filter(type => {
        if (level === 1) return ![NodeType.LOAD_IMAGE, NodeType.CONTROLNET_LOADER, NodeType.CONTROLNET_APPLY, NodeType.IP_ADAPTER].includes(type);
        if (level === 2) return type !== NodeType.IP_ADAPTER;
        return true;
      });
      const locked = relevantNodes.filter(id => !appState.gameState.unlockedNodes.includes(id));
      if (locked.length === 0) return 0;
      return NODE_DEFINITIONS[locked[0]].cost;
  }, [appState.gameState.unlockedNodes, appState.gameState.level]);

  const loadLevel = (level: 1 | 2 | 3) => {
    setAppState(prev => ({
      ...prev, screen: 'GAME', isAdminOpen: false,
      gameState: { 
        ...prev.gameState,
        level: level as any, 
        points: 0, 
        unlockedNodes: [], 
        canvasNodes: [],
        connections: [],
        promptWords: { adjective: '', subject: '', negative: [] },
        selectedImage: null,
        selectedAdapterStyle: null,
      }
    }));
  };

  const handleStartMission = () => { 
    setIsBooting(true);
    audioManager.playPowerUp();
    setTimeout(() => {
        loadLevel(1); 
        setShowTutorial(true);
        setTimeout(() => setIsBooting(false), 500);
    }, 3200); 
  };

  const handleExecute = () => {
    // 1. Calculate which image was generated
    const { adjective, subject } = appState.gameState.promptWords;
    let key = `${adjective}-${subject}`.toLowerCase().replace(/\s+/g, '-');
    if (appState.gameState.level >= 2 && appState.gameState.selectedImage) key += `-${appState.gameState.selectedImage}`;
    if (appState.gameState.level === 3 && appState.gameState.selectedAdapterStyle) key += `-${appState.gameState.selectedAdapterStyle}`;
    
    const resultImage = GENERATED_IMAGES[key] || "fallback";
    
    // 2. Mark level as complete
    setAppState(prev => {
      const current = prev.gameState.level;
      const newLevels = prev.completedLevels.includes(current) ? prev.completedLevels : [...prev.completedLevels, current];
      return { ...prev, completedLevels: newLevels };
    });

    // 3. Queue the reveal after the VAE decode phase animation finishes
    setTimeout(() => {
        setCurrentResultImage(resultImage);
    }, 500); // Small offset after explosion starts
  };

  if (isLoading) {
      return (
          <div className="h-screen w-screen bg-brand-bg flex items-center justify-center font-orbitron overflow-hidden">
              <div className="flex flex-col items-center gap-6">
                  <div className="w-20 h-20 border-8 border-brand-accent border-t-transparent rounded-full animate-spin"></div>
                  <div className="text-brand-accent font-black uppercase tracking-[0.6em] text-sm animate-pulse">Initializing Systems...</div>
              </div>
          </div>
      );
  }

  return (
    <div className="h-screen w-screen overflow-hidden font-sans text-brand-text select-none">
      <InactivityMonitor isActive={appState.screen === 'GAME'} onActivity={() => {}} onTimeout={() => setAppState(prev => ({...prev, screen:'START'}))} />
      
      <BootTransition isVisible={isBooting} />

      {(appState.screen === 'START' || isBooting) && (
        <StartScreen onStart={handleStartMission} onOpenAdmin={() => setAppState(prev => ({...prev, isAdminOpen: true}))} completedLevels={appState.completedLevels} onLoadLevel={(l) => loadLevel(l as any)} onLoadMinigame={() => setActiveMiniGame(2)} />
      )}
      {appState.screen === 'GAME' && (
        <div className={`flex h-full animate-fade-in ${isBooting ? 'opacity-0' : 'opacity-100'}`}>
          <div className="flex-grow h-full relative">
              <GameCanvas gameState={appState.gameState} draggingNode={appState.draggingNode}
                onDropNode={(n) => setAppState(prev => ({ ...prev, activeEducationalNode: n, gameState: { ...prev.gameState, canvasNodes: [...prev.gameState.canvasNodes, n] }}))}
                onUpdatePrompt={(k,v) => setAppState(prev => ({ ...prev, gameState: { ...prev.gameState, promptWords: { ...prev.gameState.promptWords, [k]: v }}}))}
                onToggleNegative={(w) => setAppState(prev => ({ ...prev, gameState: { ...prev.gameState, promptWords: { ...prev.gameState.promptWords, negative: prev.gameState.promptWords.negative.includes(w) ? prev.gameState.promptWords.negative.filter(x=>x!==w) : [...prev.gameState.promptWords.negative, w] }}}))}
                onExecute={handleExecute} onConnect={(c) => setAppState(prev => ({ ...prev, gameState: { ...prev.gameState, connections: [...prev.gameState.connections, c] }}))}
                onSelectImage={(i) => setAppState(prev => ({ ...prev, gameState: { ...prev.gameState, selectedImage: i }}))}
                onSelectAdapterStyle={(s) => setAppState(prev => ({ ...prev, gameState: { ...prev.gameState, selectedAdapterStyle: s }}))}
                onNodeDoubleClick={(n) => setAppState(prev => ({ ...prev, activeEducationalNode: n }))}
                onExplosionTrigger={(x, y) => { 
                    setExplosionOrigin({ x, y }); 
                    setIsExploding(true); 
                    // Explosion lasts longer to ensure reveal feels part of it
                    setTimeout(() => setIsExploding(false), 5000); 
                }}
              />
          </div>
          <Sidebar gameState={appState.gameState} completedLevels={appState.completedLevels}
            onOpenQuiz={() => setShowQuiz(true)} onExit={() => setAppState(prev => ({...prev, screen: 'START'}))}
            onStartLevel2={() => {
                if (appState.gameState.level === 1) setActiveMiniGame(1);
                else setShowLevel2Intro(true);
            }} 
            onStartLevel3={() => {
                if (appState.gameState.level === 2) setActiveMiniGame(2);
                else setShowLevel3Intro(true);
            }} 
            onStartFinalExam={() => setShowFinalExam(true)}
            onUnlockNode={(id) => setAppState(prev => ({...prev, gameState: {...prev.gameState, unlockedNodes: [...prev.gameState.unlockedNodes, id], points: prev.gameState.points - NODE_DEFINITIONS[id].cost }}))}
            onDragStateChange={(n) => setAppState(prev => ({ ...prev, draggingNode: n }))} onViewBadge={(badge) => { setBadgeModalType('VIEW'); setJustEarnedBadge(badge); }}
          />
        </div>
      )}
      {activeMiniGame && (
          <LoraTrainerMiniGame 
              level={activeMiniGame} 
              initialProgress={appState.gameState.loraProgress}
              onComplete={(newProgress) => {
                  setAppState(prev => {
                      const newBadges = [...prev.gameState.earnedBadges];
                      const hitMax = newProgress >= 100;
                      if (hitMax && !newBadges.includes('badge_lora_trainer')) {
                          newBadges.push('badge_lora_trainer');
                      }
                      return {
                          ...prev,
                          gameState: {
                              ...prev.gameState,
                              loraProgress: newProgress,
                              computeMultiplier: hitMax ? 2.0 : prev.gameState.computeMultiplier,
                              earnedBadges: newBadges
                          }
                      };
                  });
                  if (appState.screen === 'GAME') {
                      if (activeMiniGame === 1) setShowLevel2Intro(true);
                      if (activeMiniGame === 2) setShowLevel3Intro(true);
                  }
                  setActiveMiniGame(null);
              }} 
          />
      )}
      {appState.isAdminOpen && (
        <AdminPanel 
          questions={appState.gameData.questions} 
          technicalQuestions={appState.gameData.technicalQuestions} 
          careers={appState.gameData.careers} 
          onSave={(q,t,c) => setAppState(prev => ({...prev, gameData:{questions:q,technicalQuestions:t,careers:c}, isAdminOpen:false}))} 
          onUnlockAllNodes={() => setAppState(prev => ({...prev, gameState: {...prev.gameState, unlockedNodes: Object.values(NodeType)}}))} 
          onUnlockAllLevels={() => setAppState(prev => ({...prev, completedLevels: [1,2,3], gameState: {...prev.gameState, unlockedNodes: Object.values(NodeType), earnedBadges: BADGES.map(b => b.id)}}))} 
          onJumpLevel={loadLevel} 
          onAddPoints={(p) => setAppState(prev => ({...prev, gameState: {...prev.gameState, points: prev.gameState.points + p}}))} 
          onOpenTutorial={() => setShowTutorial(true)}
          onOpenLevel2Intro={() => setShowLevel2Intro(true)}
          onOpenLevel3Intro={() => setShowLevel3Intro(true)}
          onOpenMiniGame1={() => setActiveMiniGame(1)}
          onOpenMiniGame2={() => setActiveMiniGame(2)}
          onOpenFinalExam={() => {
            setAppState(prev => ({
              ...prev,
              gameState: {
                ...prev.gameState,
                earnedBadges: prev.gameState.earnedBadges.includes('badge_general_ai') 
                  ? prev.gameState.earnedBadges 
                  : [...prev.gameState.earnedBadges, 'badge_general_ai']
              }
            }));
            setShowFinalExam(true);
          }}
          onResetGame={() => setAppState(prev => ({
            ...prev,
            screen: 'START',
            completedLevels: [],
            gameState: { ...INITIAL_GAME_STATE }
          }))}
          onClose={() => setAppState(prev => ({...prev, isAdminOpen:false}))} 
        />
      )}
      {showQuiz && <QuizModal questions={appState.gameData.questions} usedQuestionIds={appState.gameState.usedQuestionIds} currentPoints={appState.gameState.points} targetPoints={cheapestLockedCost} isAllUnlocked={cheapestLockedCost === 0} onAddPoints={(p,c) => setAppState(prev => ({...prev, gameState:{...prev.gameState, points: prev.gameState.points + (p * prev.gameState.computeMultiplier), totalCorrect: prev.gameState.totalCorrect + (c?1:0), totalWrong: prev.gameState.totalWrong + (c?0:1)}}))} onQuestionUsed={(id)=>setAppState(prev => ({...prev, gameState:{...prev.gameState, usedQuestionIds: [...prev.gameState.usedQuestionIds, id]}}))} onResetHistory={()=>setAppState(prev => ({...prev, gameState:{...prev.gameState, usedQuestionIds: []}}))} onClose={()=>setShowQuiz(false)} />}
      {appState.activeEducationalNode && <EducationalModal node={NODE_DEFINITIONS[appState.activeEducationalNode]} onClose={() => setAppState(prev => ({ ...prev, activeEducationalNode: null }))} />}
      {showTutorial && <TutorialModal onClose={() => setShowTutorial(false)} />}
      {showLevel2Intro && <Level2IntroModal onStart={() => { loadLevel(2); setShowLevel2Intro(false); }} onCancel={() => setShowLevel2Intro(false)} />}
      {showLevel3Intro && <Level3IntroModal onStart={() => { loadLevel(3); setShowLevel3Intro(false); }} onCancel={() => setShowLevel3Intro(false)} />}
      {showFinalExam && <FinalExamModal 
        ethicalQuestions={appState.gameData.questions} 
        technicalQuestions={appState.gameData.technicalQuestions} 
        careers={appState.gameData.careers} 
        earnedBadges={appState.gameState.earnedBadges} 
        usedEthicalIds={appState.gameState.usedQuestionIds} 
        usedTechIds={appState.gameState.usedTechnicalQuestionIds} 
        onEthicalUsed={(id)=>setAppState(prev=>({...prev, gameState: {...prev.gameState, usedQuestionIds: [...prev.gameState.usedQuestionIds, id]}}))} 
        onTechUsed={(id)=>setAppState(prev=>({...prev, gameState: {...prev.gameState, usedTechnicalQuestionIds: [...prev.gameState.usedTechnicalQuestionIds, id]}}))} 
        onResetEthical={()=>setAppState(prev=>({...prev, gameState: {...prev.gameState, usedQuestionIds: []}}))} 
        onResetTech={()=>setAppState(prev=>({...prev, gameState: {...prev.gameState, usedTechnicalQuestionIds: []}}))} 
        onViewBadge={(badge) => { setBadgeModalType('VIEW'); setJustEarnedBadge(badge); }}
        onComplete={() => {
            setShowFinalExam(false);
            setAppState(prev => ({...prev, screen:'START'}));
        }} 
      />}
      {justEarnedBadge && <BadgeNotification badge={justEarnedBadge} onClose={() => setJustEarnedBadge(null)} type={badgeModalType} />}
      
      {currentResultImage && (
          <ResultModal 
            imageUrl={currentResultImage} 
            prompt={appState.gameState.promptWords} 
            onClose={() => setCurrentResultImage(null)} 
          />
      )}

      {isExploding && <ConfettiBurst x={explosionOrigin.x} y={explosionOrigin.y} />}
    </div>
  );
};
export default App;
