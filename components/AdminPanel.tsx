
import React, { useState, useRef, useMemo } from 'react';
import { EthicalQuestion, Career, NodeType } from '../types';
import { BADGES } from '../constants';
import { LockClosedIcon, TrashIcon, PlusIcon, BoltIcon, RocketLaunchIcon, GlobeAltIcon, ArrowUpTrayIcon, ArrowDownTrayIcon, WrenchScrewdriverIcon, CurrencyDollarIcon, SparklesIcon } from '@heroicons/react/24/solid';
import { audioManager } from '../utils/audio';

interface AdminPanelProps {
  questions: EthicalQuestion[];
  technicalQuestions: EthicalQuestion[];
  careers: Career[];
  onSave: (questions: EthicalQuestion[], technicalQuestions: EthicalQuestion[], careers: Career[]) => void;
  onUnlockAllNodes: () => void;
  onUnlockAllLevels: () => void;
  onJumpLevel: (level: 1 | 2 | 3) => void;
  onAddPoints: (amount: number) => void;
  onOpenTutorial: () => void;
  onOpenLevel2Intro: () => void;
  onOpenLevel3Intro: () => void;
  onOpenFinalExam: () => void;
  onOpenMiniGame1: () => void;
  onOpenMiniGame2: () => void;
  onResetGame: () => void;
  onClose: () => void;
}

type TabType = 'ETHICAL' | 'TECH' | 'CAREERS' | 'SYSTEM';

export const AdminPanel: React.FC<AdminPanelProps> = ({ 
  questions, 
  technicalQuestions, 
  careers, 
  onSave, 
  onUnlockAllNodes,
  onUnlockAllLevels, 
  onJumpLevel, 
  onAddPoints,
  onOpenTutorial,
  onOpenLevel2Intro,
  onOpenLevel3Intro,
  onOpenFinalExam,
  onOpenMiniGame1,
  onOpenMiniGame2,
  onResetGame,
  onClose 
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [password, setPassword] = useState("");
  const [activeTab, setActiveTab] = useState<TabType>('ETHICAL');
  
  // Local state for all content
  const [localEthical, setLocalEthical] = useState<EthicalQuestion[]>(questions);
  const [localTech, setLocalTech] = useState<EthicalQuestion[]>(technicalQuestions);
  const [localCareers, setLocalCareers] = useState<Career[]>(careers);
  
  // Selection state
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentList = useMemo(() => {
    if (activeTab === 'ETHICAL') return localEthical;
    if (activeTab === 'TECH') return localTech;
    if (activeTab === 'CAREERS') return localCareers;
    return [];
  }, [activeTab, localEthical, localTech, localCareers]);

  const selectedItem = useMemo(() => {
    if (!selectedId) return null;
    return (currentList as any[]).find(item => item.id === selectedId);
  }, [selectedId, currentList]);

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.questions) setLocalEthical(data.questions);
        if (data.technicalQuestions) setLocalTech(data.technicalQuestions);
        if (data.careers) setLocalCareers(data.careers);
        audioManager.playSuccess();
        alert("Import Successful!");
      } catch (err) {
        audioManager.playError();
        alert("Error parsing JSON file.");
      }
    };
    reader.readAsText(file);
  };

  const handleExport = () => {
    const data = {
      questions: localEthical,
      technicalQuestions: localTech,
      careers: localCareers
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'game_data.json';
    a.click();
    URL.revokeObjectURL(url);
    audioManager.playSuccess();
  };

  const handleAddItem = () => {
    const newId = `${activeTab === 'CAREERS' ? 'c' : 'q'}${Date.now()}`;
    if (activeTab === 'ETHICAL' || activeTab === 'TECH') {
      const newItem: EthicalQuestion = {
        id: newId,
        question: "New Question Text",
        options: ["Option 1", "Option 2", "Option 3", "Option 4"],
        correctIndex: 0,
        explanation: "Explanation text",
        points: 100
      };
      if (activeTab === 'ETHICAL') setLocalEthical([newItem, ...localEthical]);
      else setLocalTech([newItem, ...localTech]);
    } else if (activeTab === 'CAREERS') {
      const newItem: Career = {
        id: newId,
        title: "New Career Title",
        description: "New Career Description",
        companies: ["Example Company"],
        whyTexasMatters: "Texas explanation here.",
        requiredBadgeId: BADGES[0].id
      };
      setLocalCareers([newItem, ...localCareers]);
    }
    setSelectedId(newId);
    audioManager.playClick();
  };

  const handleDeleteItem = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (activeTab === 'ETHICAL') setLocalEthical(prev => prev.filter(q => q.id !== id));
    else if (activeTab === 'TECH') setLocalTech(prev => prev.filter(q => q.id !== id));
    else if (activeTab === 'CAREERS') setLocalCareers(prev => prev.filter(c => c.id !== id));
    
    if (selectedId === id) setSelectedId(null);
    audioManager.playError();
  };

  const updateSelectedItem = (field: string, value: any) => {
    if (activeTab === 'ETHICAL') {
      setLocalEthical(prev => prev.map(q => q.id === selectedId ? { ...q, [field]: value } : q));
    } else if (activeTab === 'TECH') {
      setLocalTech(prev => prev.map(q => q.id === selectedId ? { ...q, [field]: value } : q));
    } else if (activeTab === 'CAREERS') {
      setLocalCareers(prev => prev.map(c => c.id === selectedId ? { ...c, [field]: value } : c));
    }
  };

  const updateOption = (idx: number, text: string) => {
    if (!selectedItem) return;
    const newOptions = [...selectedItem.options];
    newOptions[idx] = text;
    updateSelectedItem('options', newOptions);
  };

  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 bg-brand-bg/80 backdrop-blur-xl z-[1000] flex items-center justify-center font-orbitron overflow-hidden">
        {/* Background Blobs for consistency */}
        <div className="lava-blob w-[400px] h-[400px] bg-blue-300 top-[-10%] left-[-10%] animate-liquid-drift opacity-20"></div>
        <div className="lava-blob w-[300px] h-[300px] bg-cyan-200 bottom-[-15%] right-[-5%] animate-liquid-drift opacity-20" style={{animationDelay: '-8s'}}></div>

        <div className="liquid-glass p-12 text-center shadow-2xl max-w-md w-full mx-4 relative overflow-hidden">
          <div className="absolute inset-0 glossy-shine opacity-20 pointer-events-none"></div>
          
          <div className="w-20 h-20 bg-brand-accent/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <LockClosedIcon className="w-10 h-10 text-brand-accent" />
          </div>
          <h2 className="text-brand-text font-black mb-2 uppercase tracking-[0.3em] text-xl">Terminal Locked</h2>
          <p className="text-brand-subtext text-xs uppercase tracking-widest mb-8 opacity-60">Authorized Personnel Only</p>
          
          <div className="space-y-4 relative z-10">
            <input 
              type="password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              onKeyDown={e => e.key === 'Enter' && password === 'Groovejonesiscool!' && setIsAuthenticated(true)}
              className="w-full bg-white/90 border-2 border-brand-accent/30 p-4 rounded-2xl text-center text-slate-900 placeholder:text-slate-400 focus:border-brand-accent outline-none transition-all font-bold tracking-widest shadow-inner" 
              placeholder="••••••••" 
            />
            <button 
              onClick={() => password === 'Groovejonesiscool!' && setIsAuthenticated(true)} 
              className="liquid-button w-full py-4 text-brand-accent font-black rounded-2xl uppercase tracking-[0.2em] text-sm"
            >
              Access Core
            </button>
            <button 
              onClick={onClose}
              className="text-brand-subtext text-[10px] font-bold uppercase tracking-widest hover:text-brand-accent transition-colors mt-4"
            >
              Return to Surface
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-brand-bg/60 backdrop-blur-md z-[1000] flex flex-col items-center justify-center p-4 md:p-8 font-orbitron overflow-hidden">
      {/* Background Blobs */}
      <div className="lava-blob w-[600px] h-[600px] bg-blue-300 top-[-10%] left-[-10%] animate-liquid-drift opacity-10"></div>
      <div className="lava-blob w-[500px] h-[500px] bg-cyan-200 bottom-[-15%] right-[-5%] animate-liquid-drift opacity-10" style={{animationDelay: '-8s'}}></div>

      <div className="liquid-glass w-full max-w-7xl h-full flex flex-col overflow-hidden shadow-[0_50px_100px_rgba(0,102,255,0.1)] relative">
        <div className="absolute inset-0 glossy-shine opacity-10 pointer-events-none"></div>
        
        {/* Header */}
        <div className="p-6 bg-white/60 flex justify-between items-center border-b border-white/40 relative z-10">
          <div className="flex items-center gap-8">
            <div>
                <h1 className="text-2xl font-black text-brand-text tracking-tighter uppercase">Admin<span className="text-brand-accent">Terminal</span></h1>
                <div className="text-[9px] font-bold text-brand-accent/60 uppercase tracking-[0.3em] mt-1">System Architecture v2.5</div>
            </div>
            <div className="hidden md:flex gap-6 text-[10px] font-black text-brand-subtext uppercase tracking-widest">
              <button onClick={() => fileInputRef.current?.click()} className="hover:text-brand-accent transition-colors flex items-center gap-2">
                <ArrowUpTrayIcon className="w-3 h-3" /> Import Data
              </button>
              <button onClick={handleExport} className="hover:text-brand-accent transition-colors flex items-center gap-2">
                <ArrowDownTrayIcon className="w-3 h-3" /> Export Data
              </button>
              <input type="file" ref={fileInputRef} className="hidden" accept=".json" onChange={handleImport} />
            </div>
          </div>
          <div className="flex gap-4 items-center">
            <button onClick={onClose} className="text-brand-subtext text-xs font-black uppercase tracking-widest hover:text-brand-text transition-colors px-4">Cancel</button>
            <button 
              onClick={() => { onSave(localEthical, localTech, localCareers); audioManager.playSuccess(); }}
              className="liquid-button px-8 py-3 text-brand-accent font-black uppercase text-xs tracking-widest"
            >
              Save & Synchronize
            </button>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="flex bg-white/40 px-6 border-b border-white/20 relative z-10">
          <button onClick={() => { setActiveTab('ETHICAL'); setSelectedId(null); }} className={`px-8 py-5 text-[10px] font-black uppercase tracking-[0.3em] border-b-4 transition-all ${activeTab === 'ETHICAL' ? 'border-brand-accent text-brand-accent bg-white/60' : 'border-transparent text-brand-subtext/60 hover:text-brand-subtext'}`}>Ethical</button>
          <button onClick={() => { setActiveTab('TECH'); setSelectedId(null); }} className={`px-8 py-5 text-[10px] font-black uppercase tracking-[0.3em] border-b-4 transition-all ${activeTab === 'TECH' ? 'border-brand-accent text-brand-accent bg-white/60' : 'border-transparent text-brand-subtext/60 hover:text-brand-subtext'}`}>Technical</button>
          <button onClick={() => { setActiveTab('CAREERS'); setSelectedId(null); }} className={`px-8 py-5 text-[10px] font-black uppercase tracking-[0.3em] border-b-4 transition-all ${activeTab === 'CAREERS' ? 'border-brand-accent text-brand-accent bg-white/60' : 'border-transparent text-brand-subtext/60 hover:text-brand-subtext'}`}>Careers</button>
          <button onClick={() => { setActiveTab('SYSTEM'); setSelectedId(null); }} className={`px-8 py-5 text-[10px] font-black uppercase tracking-[0.3em] border-b-4 transition-all ${activeTab === 'SYSTEM' ? 'border-brand-accent text-brand-accent bg-white/60' : 'border-transparent text-brand-subtext/60 hover:text-brand-subtext'}`}>
            <WrenchScrewdriverIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-grow flex min-h-0 relative z-10">
          
          {activeTab !== 'SYSTEM' ? (
            <>
              {/* Left Sidebar List */}
              <div className="w-80 border-r border-white/40 flex flex-col bg-white/20">
                <div className="p-6">
                  <button 
                    onClick={handleAddItem}
                    className="w-full py-4 border-2 border-dashed border-brand-accent/40 text-brand-accent rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-brand-accent/5 transition-all flex items-center justify-center gap-2"
                  >
                    <PlusIcon className="w-4 h-4" /> Add {activeTab === 'CAREERS' ? 'Career' : 'Entry'}
                  </button>
                </div>
                <div className="flex-grow overflow-y-auto px-4 pb-6 space-y-3 no-scrollbar">
                  {currentList.map((item) => (
                    <div 
                      key={item.id}
                      onClick={() => { setSelectedId(item.id); audioManager.playClick(); }}
                      className={`p-5 rounded-2xl cursor-pointer group relative transition-all border-2 ${selectedId === item.id ? 'bg-white/80 border-brand-accent shadow-lg scale-[1.02]' : 'bg-white/30 border-transparent hover:bg-white/50'}`}
                    >
                      <div className="text-[8px] text-brand-accent font-black mb-2 uppercase tracking-widest opacity-40">ID: {item.id}</div>
                      <div className="text-xs text-brand-text font-bold line-clamp-2 leading-relaxed">
                        {activeTab === 'CAREERS' ? item.title : item.question}
                      </div>
                      <button 
                        onClick={(e) => handleDeleteItem(e, item.id)}
                        className="absolute top-3 right-3 p-2 text-brand-cta opacity-0 group-hover:opacity-100 transition-opacity hover:bg-brand-cta/10 rounded-xl"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Editor */}
              <div className="flex-grow p-10 overflow-y-auto bg-white/5 no-scrollbar">
                {selectedItem ? (
                  <div className="max-w-3xl space-y-8 animate-fade-in">
                    
                    {activeTab === 'CAREERS' ? (
                      /* Career Specific Editor */
                      <div className="space-y-8">
                        <div className="grid grid-cols-2 gap-8">
                            <div className="col-span-2">
                                <label className="text-[10px] text-brand-accent font-black uppercase tracking-[0.2em] block mb-3">Career Title</label>
                                <input 
                                    type="text"
                                    value={selectedItem.title}
                                    onChange={(e) => updateSelectedItem('title', e.target.value)}
                                    className="w-full bg-white/60 border-2 border-brand-accent/10 rounded-2xl p-5 text-brand-text font-bold focus:border-brand-accent outline-none transition-all shadow-sm"
                                    placeholder="e.g. Neural Architect"
                                />
                            </div>
                            <div>
                                <label className="text-[10px] text-brand-accent font-black uppercase tracking-[0.2em] block mb-3">Required Badge</label>
                                <select 
                                    value={selectedItem.requiredBadgeId || ""}
                                    onChange={(e) => updateSelectedItem('requiredBadgeId', e.target.value)}
                                    className="w-full bg-white/60 border-2 border-brand-accent/10 rounded-2xl p-5 text-brand-text font-bold focus:border-brand-accent outline-none transition-all shadow-sm appearance-none"
                                >
                                    <option value="">No Badge Required</option>
                                    {BADGES.map(badge => (
                                    <option key={badge.id} value={badge.id}>{badge.icon} {badge.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="text-[10px] text-brand-accent font-black uppercase tracking-[0.2em] block mb-3">System ID</label>
                                <input 
                                    type="text"
                                    value={selectedItem.id}
                                    readOnly
                                    className="w-full bg-black/5 border-2 border-transparent rounded-2xl p-5 text-brand-subtext font-mono text-xs opacity-50"
                                />
                            </div>
                        </div>

                        <div>
                          <label className="text-[10px] text-brand-accent font-black uppercase tracking-[0.2em] block mb-3">Career Description</label>
                          <textarea 
                            value={selectedItem.description}
                            onChange={(e) => updateSelectedItem('description', e.target.value)}
                            className="w-full bg-white/60 border-2 border-brand-accent/10 rounded-2xl p-5 text-brand-text font-bold h-32 focus:border-brand-accent outline-none transition-all shadow-sm leading-relaxed"
                            placeholder="Describe the role and its impact..."
                          />
                        </div>

                        <div>
                          <label className="text-[10px] text-brand-accent font-black uppercase tracking-[0.2em] block mb-3">Key Companies (Comma Separated)</label>
                          <textarea 
                            value={selectedItem.companies.join(", ")}
                            onChange={(e) => updateSelectedItem('companies', e.target.value.split(",").map(s => s.trim()).filter(s => s !== ""))}
                            className="w-full bg-white/60 border-2 border-brand-accent/10 rounded-2xl p-5 text-brand-text font-bold h-24 focus:border-brand-accent outline-none transition-all shadow-sm"
                            placeholder="Groove Jones, Google, NVIDIA..."
                          />
                        </div>

                        <div>
                          <label className="text-[10px] text-brand-accent font-black uppercase tracking-[0.2em] block mb-3">The Texas Connection</label>
                          <textarea 
                            value={selectedItem.whyTexasMatters}
                            onChange={(e) => updateSelectedItem('whyTexasMatters', e.target.value)}
                            className="w-full bg-white/60 border-2 border-brand-accent/10 rounded-2xl p-5 text-brand-text font-bold h-32 focus:border-brand-accent outline-none transition-all shadow-sm leading-relaxed"
                            placeholder="Explain why this career thrives in Texas..."
                          />
                        </div>
                      </div>
                    ) : (
                      /* Question Specific Editor */
                      <div className="space-y-8">
                        <div>
                          <label className="text-[10px] text-brand-accent font-black uppercase tracking-[0.2em] block mb-3">Question Prompt</label>
                          <textarea 
                            value={selectedItem.question}
                            onChange={(e) => updateSelectedItem('question', e.target.value)}
                            className="w-full bg-white/60 border-2 border-brand-accent/10 rounded-2xl p-6 text-brand-text font-bold h-40 focus:border-brand-accent outline-none transition-all shadow-sm leading-relaxed text-lg"
                            placeholder="Enter the educational question..."
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-8">
                          <div>
                            <label className="text-[10px] text-brand-accent font-black uppercase tracking-[0.2em] block mb-3">Reward Points</label>
                            <input 
                              type="number"
                              value={selectedItem.points || 0}
                              onChange={(e) => updateSelectedItem('points', parseInt(e.target.value))}
                              className="w-full bg-white/60 border-2 border-brand-accent/10 rounded-2xl p-5 text-brand-text font-black focus:border-brand-accent outline-none shadow-sm"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] text-brand-accent font-black uppercase tracking-[0.2em] block mb-3">System ID</label>
                            <input 
                              type="text"
                              value={selectedItem.id}
                              readOnly
                              className="w-full bg-black/5 border-2 border-transparent rounded-2xl p-5 text-brand-subtext font-mono text-xs opacity-50"
                            />
                          </div>
                        </div>

                        <div className="space-y-5">
                          <label className="text-[10px] text-brand-accent font-black uppercase tracking-[0.2em] block mb-3">Response Options</label>
                          <div className="space-y-4">
                            {selectedItem.options.map((opt: string, idx: number) => (
                              <div key={idx} className="flex items-center gap-5 group">
                                <div className="relative flex items-center justify-center">
                                    <input 
                                    type="radio" 
                                    name="correctIndex"
                                    checked={selectedItem.correctIndex === idx}
                                    onChange={() => updateSelectedItem('correctIndex', idx)}
                                    className="w-8 h-8 accent-brand-accent cursor-pointer opacity-0 absolute z-10"
                                    />
                                    <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${selectedItem.correctIndex === idx ? 'bg-brand-accent border-brand-accent shadow-[0_0_15px_rgba(0,102,255,0.4)]' : 'bg-white/40 border-brand-accent/20'}`}>
                                        {selectedItem.correctIndex === idx && <div className="w-2.5 h-2.5 bg-white rounded-full"></div>}
                                    </div>
                                </div>
                                <input 
                                  type="text"
                                  value={opt}
                                  onChange={(e) => updateOption(idx, e.target.value)}
                                  className={`flex-grow bg-white/60 border-2 rounded-2xl p-5 text-brand-text font-bold transition-all focus:border-brand-accent outline-none shadow-sm ${selectedItem.correctIndex === idx ? 'border-brand-accent' : 'border-brand-accent/10'}`}
                                  placeholder={`Option ${idx + 1}`}
                                />
                              </div>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label className="text-[10px] text-brand-accent font-black uppercase tracking-[0.2em] block mb-3">Educational Feedback</label>
                          <textarea 
                            value={selectedItem.explanation || ""}
                            onChange={(e) => updateSelectedItem('explanation', e.target.value)}
                            className="w-full bg-white/60 border-2 border-brand-accent/10 rounded-2xl p-5 text-brand-text font-bold h-32 focus:border-brand-accent outline-none transition-all shadow-sm leading-relaxed"
                            placeholder="Explain why this is the correct answer..."
                          />
                        </div>
                      </div>
                    )}

                    <div className="pt-10 border-t border-white/40 flex justify-end gap-6 items-center">
                      <button 
                        onClick={() => setSelectedId(null)}
                        className="text-brand-subtext text-xs font-black uppercase tracking-widest hover:text-brand-cta transition-colors"
                      >
                        Discard Changes
                      </button>
                      <button 
                        onClick={() => { setSelectedId(null); audioManager.playSuccess(); }}
                        className="liquid-button px-12 py-4 text-brand-accent font-black uppercase text-sm tracking-widest"
                      >
                        Confirm Entry
                      </button>
                    </div>

                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center opacity-20">
                    <div className="w-32 h-32 bg-brand-accent/10 rounded-full flex items-center justify-center mb-8">
                        <DocumentDuplicateIcon className="w-16 h-16 text-brand-accent" />
                    </div>
                    <p className="uppercase tracking-[0.5em] text-sm font-black text-brand-text">Select an entry to edit</p>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex-grow p-12 overflow-y-auto no-scrollbar">
              <div className="max-w-4xl mx-auto space-y-12">
                
                {/* Level Jump Section */}
                <div className="bg-white/40 p-10 rounded-[2.5rem] border-2 border-white/60 shadow-xl animate-fade-in">
                  <h3 className="text-brand-cta font-black uppercase mb-8 flex items-center gap-3 tracking-[0.2em] text-xl">
                    <RocketLaunchIcon className="w-8 h-8"/> Level Overrides
                  </h3>
                  <div className="grid grid-cols-3 gap-8">
                    {[1, 2, 3].map(l => (
                      <button 
                        key={l}
                        onClick={() => { onJumpLevel(l as any); onClose(); }} 
                        className="liquid-button px-6 py-10 text-brand-text font-black rounded-3xl uppercase tracking-widest text-sm hover:bg-brand-cta hover:text-white transition-all"
                      >
                        Phase {l}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Modal Overrides Section */}
                <div className="bg-white/40 p-10 rounded-[2.5rem] border-2 border-white/60 shadow-xl animate-fade-in delay-75">
                  <h3 className="text-brand-cyan font-black uppercase mb-8 flex items-center gap-3 tracking-[0.2em] text-xl">
                    <BoltIcon className="w-8 h-8"/> Modal Overrides
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                    <button onClick={() => { onOpenTutorial(); onClose(); }} className="liquid-button py-6 text-brand-text font-black rounded-2xl uppercase tracking-widest text-[10px] hover:bg-brand-cyan hover:text-white transition-all">Tutorial</button>
                    <button onClick={() => { onOpenLevel2Intro(); onClose(); }} className="liquid-button py-6 text-brand-text font-black rounded-2xl uppercase tracking-widest text-[10px] hover:bg-brand-cyan hover:text-white transition-all">Lvl 2 Intro</button>
                    <button onClick={() => { onOpenLevel3Intro(); onClose(); }} className="liquid-button py-6 text-brand-text font-black rounded-2xl uppercase tracking-widest text-[10px] hover:bg-brand-cyan hover:text-white transition-all">Lvl 3 Intro</button>
                    <button onClick={() => { onOpenMiniGame1(); onClose(); }} className="liquid-button py-6 text-brand-text font-black rounded-2xl uppercase tracking-widest text-[10px] hover:bg-brand-cyan hover:text-white transition-all">Minigame 1</button>
                    <button onClick={() => { onOpenMiniGame2(); onClose(); }} className="liquid-button py-6 text-brand-text font-black rounded-2xl uppercase tracking-widest text-[10px] hover:bg-brand-cyan hover:text-white transition-all">Minigame 2</button>
                    <button onClick={() => { onOpenFinalExam(); onClose(); }} className="liquid-button py-6 text-brand-text font-black rounded-2xl uppercase tracking-widest text-[10px] hover:bg-brand-cyan hover:text-white transition-all">Final Exam</button>
                  </div>
                </div>

                {/* Resource Injection Section */}
                <div className="bg-white/40 p-10 rounded-[2.5rem] border-2 border-white/60 shadow-xl animate-fade-in delay-150">
                  <h3 className="text-brand-accent font-black uppercase mb-8 flex items-center gap-3 tracking-[0.2em] text-xl">
                    <CurrencyDollarIcon className="w-8 h-8"/> Resource Injection
                  </h3>
                  <div className="grid grid-cols-2 gap-8">
                    <button 
                      onClick={() => { onAddPoints(1000); audioManager.playCorrect(); }} 
                      className="liquid-button w-full py-6 text-brand-accent font-black rounded-3xl uppercase tracking-widest text-xs flex items-center justify-center gap-4 hover:bg-brand-accent hover:text-white group transition-all"
                    >
                      <PlusIcon className="w-6 h-6 group-hover:scale-110 transition-transform"/> Add 1000 Energy
                    </button>
                    <button 
                      onClick={() => { onUnlockAllNodes(); audioManager.playInstall(); }} 
                      className="liquid-button w-full py-6 text-brand-accent font-black rounded-3xl uppercase tracking-widest text-xs flex items-center justify-center gap-4 hover:bg-brand-accent hover:text-white group transition-all"
                    >
                      <SparklesIcon className="w-6 h-6 group-hover:scale-110 transition-transform"/> Unlock All Nodes
                    </button>
                  </div>
                </div>

                {/* Global State Section */}
                <div className="bg-white/40 p-10 rounded-[2.5rem] border-2 border-white/60 shadow-xl animate-fade-in delay-200">
                  <h3 className="text-brand-subtext font-black uppercase mb-8 flex items-center gap-3 tracking-[0.2em] text-xl">
                    <GlobeAltIcon className="w-8 h-8"/> System Management
                  </h3>
                  <div className="grid grid-cols-3 gap-8">
                    <button 
                      onClick={() => { onUnlockAllLevels(); audioManager.playBadgeWin(); }} 
                      className="liquid-button w-full py-6 text-brand-accent font-black rounded-3xl uppercase tracking-widest text-xs hover:bg-brand-accent hover:text-white transition-all"
                    >
                      Force Complete All
                    </button>
                    <button 
                      onClick={() => { onResetGame(); audioManager.playError(); }} 
                      className="liquid-button w-full py-6 text-brand-cta font-black rounded-3xl uppercase tracking-widest text-xs hover:bg-brand-cta hover:text-white transition-all"
                    >
                      Reset Progress
                    </button>
                    <button 
                      onClick={() => { window.location.reload(); }} 
                      className="liquid-button w-full py-6 text-brand-cta font-black rounded-3xl uppercase tracking-widest text-xs hover:bg-brand-cta hover:text-white transition-all"
                    >
                      Hard Reboot
                    </button>
                  </div>
                </div>

              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Re-importing missing heroicons locally for this component
function DocumentDuplicateIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 8.25V6a2.25 2.25 0 0 0-2.25-2.25H6A2.25 2.25 0 0 0 3.75 6v8.25A2.25 2.25 0 0 0 6 16.5h2.25m8.25-8.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-7.5A2.25 2.25 0 0 1 8.25 18v-1.5m8.25-8.25h-6a2.25 2.25 0 0 0-2.25 2.25v6" />
    </svg>
  );
}
