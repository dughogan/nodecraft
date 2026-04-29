
import React, { useState, useEffect } from 'react';
import { EthicalQuestion, Career, Badge } from '../types';
import { AcademicCapIcon, BriefcaseIcon, ShieldCheckIcon, BuildingOffice2Icon, MapPinIcon, ExclamationTriangleIcon, ArrowRightIcon, ArrowUturnLeftIcon, LockClosedIcon } from '@heroicons/react/24/solid';
import { audioManager } from '../utils/audio';
import { BADGES } from '../constants';

interface FinalExamModalProps {
  ethicalQuestions: EthicalQuestion[];
  technicalQuestions: EthicalQuestion[];
  careers?: Career[];
  earnedBadges?: string[];
  usedEthicalIds: string[];
  usedTechIds: string[];
  onEthicalUsed: (id: string) => void;
  onTechUsed: (id: string) => void;
  onResetEthical: () => void;
  onResetTech: () => void;
  onComplete: () => void;
  onViewBadge?: (badge: Badge) => void;
}

export const FinalExamModal: React.FC<FinalExamModalProps> = ({ 
    ethicalQuestions, 
    technicalQuestions, 
    careers = [], 
    earnedBadges = [],
    usedEthicalIds,
    usedTechIds,
    onEthicalUsed,
    onTechUsed,
    onResetEthical,
    onResetTech,
    onComplete,
    onViewBadge
}) => {
  const [questions, setQuestions] = useState<EthicalQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isExamFinished, setIsExamFinished] = useState(false);
  const [showCareerMap, setShowCareerMap] = useState(false);
  
  const [selectedCareer, setSelectedCareer] = useState<Career | null>(null);

  useEffect(() => {
    const pickUniqueSet = () => {
        const shuffle = (array: any[]) => [...array].sort(() => 0.5 - Math.random());

        const usedEthicalTexts = ethicalQuestions.filter(q => usedEthicalIds.includes(q.id)).map(q => q.question);
        let availEthical = ethicalQuestions.filter(q => !usedEthicalIds.includes(q.id) && !usedEthicalTexts.includes(q.question));
        if (availEthical.length < 3) {
            onResetEthical();
            availEthical = ethicalQuestions;
        }
        const pickedEthical = shuffle(availEthical).slice(0, 3);
        pickedEthical.forEach(q => onEthicalUsed(q.id));

        const usedTechTexts = technicalQuestions.filter(q => usedTechIds.includes(q.id)).map(q => q.question);
        let availTech = technicalQuestions.filter(q => !usedTechIds.includes(q.id) && !usedTechTexts.includes(q.question));
        if (availTech.length < 3) {
            onResetTech();
            availTech = technicalQuestions;
        }
        const pickedTech = shuffle(availTech).slice(0, 3);
        pickedTech.forEach(q => onTechUsed(q.id));

        setQuestions(shuffle([...pickedEthical, ...pickedTech]));
    };

    if (questions.length === 0) {
        pickUniqueSet();
    }
  }, [ethicalQuestions, technicalQuestions]);

  const handleAnswer = (index: number) => {
      if (isAnswered) return;
      setSelectedOption(index);
      setIsAnswered(true);

      const currentQ = questions[currentIndex];
      if (index === currentQ.correctIndex) {
          setScore(prev => prev + 1);
          audioManager.playCorrect();
      } else {
          audioManager.playError();
      }
  };

  const handleNext = () => {
      if (currentIndex < questions.length - 1) {
          setCurrentIndex(prev => prev + 1);
          setSelectedOption(null);
          setIsAnswered(false);
          audioManager.playClick();
      } else {
          setIsExamFinished(true);
          audioManager.playSuccess();
      }
  };

  const handleShowCareer = () => {
      // Show all careers if none are eligible, or just show all for the final screen
      const eligibleCareers = careers.length > 0 ? careers : [];

      if (eligibleCareers.length > 0) {
          let random;
          if (eligibleCareers.length > 1 && selectedCareer) {
              const otherCareers = eligibleCareers.filter(c => c.id !== selectedCareer.id);
              random = otherCareers[Math.floor(Math.random() * otherCareers.length)];
          } else {
              random = eligibleCareers[Math.floor(Math.random() * eligibleCareers.length)];
          }
          
          setSelectedCareer(random);
          audioManager.playPowerUp();
      } else {
          audioManager.playError();
      }
  };

  const handleFinish = () => {
      audioManager.playClick();
      onComplete();
  };

  if (questions.length === 0) return null;

  if (showCareerMap) {
      // Show all careers in the map so the user can see their content
      const displayCareers = careers;
      return (
          <div className="fixed inset-0 bg-white/20 backdrop-blur-md z-[90] flex items-center justify-center p-4 font-orbitron animate-fade-in no-scrollbar">
              <div className="liquid-glass !bg-white/80 w-full max-w-4xl p-10 relative shadow-2xl flex flex-col h-auto max-h-[95vh] border-white/80 no-scrollbar overflow-hidden">
                  <div className="absolute inset-0 glossy-shine opacity-10"></div>
                  <div className="flex justify-between items-center mb-8 relative z-10 flex-shrink-0">
                      <div>
                          <h2 className="text-4xl font-black text-brand-text uppercase tracking-tighter">STEM Career Map</h2>
                          <p className="text-brand-accent font-black tracking-[0.3em] uppercase text-[10px]">Explore your future in AI</p>
                      </div>
                      <button onClick={() => setShowCareerMap(false)} className="p-3 bg-white/60 rounded-full hover:bg-white transition-all border border-white shadow-sm">
                          <ArrowUturnLeftIcon className="w-6 h-6 text-brand-text" />
                      </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 overflow-y-auto pr-2 no-scrollbar pb-6 relative z-10">
                      {displayCareers.map(career => {
                          const isLocked = career.requiredBadgeId && !earnedBadges.includes(career.requiredBadgeId);
                          return (
                            <button 
                              key={career.id}
                              onClick={() => { setSelectedCareer(career); setShowCareerMap(false); audioManager.playClick(); }}
                              className={`text-left p-5 bg-white/40 border-2 border-white rounded-[1.5rem] hover:bg-white/80 transition-all group relative overflow-hidden shadow-sm hover:shadow-md ${isLocked ? 'opacity-80' : ''}`}
                            >
                                <div className="absolute inset-0 glossy-shine opacity-0 group-hover:opacity-10 transition-opacity"></div>
                                <div className="flex justify-between items-start mb-1">
                                  <h3 className="text-base font-black text-brand-text uppercase group-hover:text-brand-accent transition-colors leading-tight pr-4">
                                    {career.title}
                                    {isLocked && <LockClosedIcon className="w-3 h-3 inline-block ml-1 opacity-40" />}
                                  </h3>
                                  <ArrowRightIcon className="w-4 h-4 text-brand-accent opacity-0 group-hover:opacity-100 transition-all transform translate-x-[-10px] group-hover:translate-x-0 flex-shrink-0" />
                                </div>
                                <p className="text-brand-text/60 font-sans text-[11px] leading-relaxed line-clamp-2">{career.description}</p>
                            </button>
                          );
                      })}
                  </div>
              </div>
          </div>
      );
  }

  if (selectedCareer) {
      const relatedBadges = BADGES.filter(b => b.id === selectedCareer.requiredBadgeId && earnedBadges.includes(b.id));
      
      return (
          <div className="fixed inset-0 bg-white/20 backdrop-blur-md z-[90] flex items-center justify-center p-4 font-orbitron animate-fade-in no-scrollbar">
              <div className="liquid-glass !bg-white/80 w-full max-w-2xl p-10 relative shadow-2xl flex flex-col items-center h-auto max-h-[95vh] border-white/80 no-scrollbar overflow-hidden">
                  <div className="absolute inset-0 glossy-shine opacity-10"></div>
                  <div className="flex flex-col items-center gap-3 mb-8 relative z-10 flex-shrink-0">
                      <div className="p-6 bg-white/80 rounded-full border-2 border-brand-accent shadow-xl">
                        <BriefcaseIcon className="w-16 h-16 text-brand-accent" />
                      </div>
                      <div className="px-5 py-2 bg-brand-accent text-white text-[11px] font-black uppercase rounded-full tracking-widest shadow-lg">Professional Analysis Complete</div>
                  </div>
                  
                  <div className="flex-grow flex flex-col items-center justify-center overflow-hidden">
                    <h2 className="text-4xl font-black text-brand-text mb-4 uppercase tracking-tighter text-center leading-none relative z-10">{selectedCareer.title}</h2>
                    
                    <div className="mb-8 text-center px-4 relative z-10">
                      <p className="text-brand-text font-sans text-xl leading-relaxed font-medium italic">{selectedCareer.description}</p>
                    </div>

                    <div className="bg-white/70 border-2 border-white p-6 rounded-[2rem] w-full mb-10 shadow-inner relative z-10">
                        <h4 className="text-[10px] font-black text-brand-accent uppercase tracking-[0.3em] mb-3 flex items-center gap-3">
                          <MapPinIcon className="w-5 h-5" />
                          Texas AI Hub
                        </h4>
                        <p className="text-brand-subtext font-sans text-base leading-relaxed font-medium">{selectedCareer.whyTexasMatters}</p>
                    </div>
                  </div>

                  <div className="flex gap-4 w-full relative z-10 flex-shrink-0">
                      <button 
                          onClick={() => setShowCareerMap(true)}
                          className="flex-1 px-8 py-5 liquid-button !rounded-[1.5rem] text-brand-subtext font-black hover:text-brand-accent uppercase tracking-widest transition-all text-sm"
                      >
                          Career Map
                      </button>
                      <button 
                          onClick={handleFinish}
                          className="flex-1 px-10 py-5 bg-brand-accent text-white font-black hover:bg-brand-text uppercase tracking-[0.2em] btn-cut-br transition-all text-sm shadow-2xl"
                      >
                          Finish Session
                      </button>
                  </div>
              </div>
          </div>
      );
  }

  if (isExamFinished) {
      const percentage = Math.round((score / questions.length) * 100);
      const passed = percentage >= 60;

      return (
        <div className="fixed inset-0 bg-white/20 backdrop-blur-md z-[90] flex items-center justify-center p-4 font-orbitron animate-fade-in no-scrollbar">
             <div className="liquid-glass !bg-white/80 w-full max-w-2xl p-8 text-center relative shadow-2xl border-white/80 h-auto max-h-[90vh] flex flex-col justify-center no-scrollbar">
                 <div className="absolute inset-0 glossy-shine opacity-10"></div>
                 <div className="flex-shrink-0">
                    <AcademicCapIcon className="w-20 h-20 text-brand-accent mx-auto mb-6 relative z-10" />
                    <h2 className="text-5xl font-black text-brand-text mb-3 uppercase tracking-tighter relative z-10">Evaluation Core</h2>
                    <p className="text-brand-accent font-black tracking-[0.4em] uppercase text-xs mb-10 border-b border-white/40 pb-5 relative z-10">Final Certification Output</p>
                 </div>
                 
                 <div className="flex justify-center gap-12 mb-10 relative z-10 flex-shrink-0">
                     <div className="text-center">
                         <div className="text-[10px] text-brand-subtext font-black uppercase tracking-widest mb-2">Score</div>
                         <div className="text-6xl font-black text-brand-text">{percentage}%</div>
                     </div>
                 </div>

                 <p className="text-brand-subtext font-sans text-xl mb-12 max-w-md mx-auto leading-relaxed font-medium relative z-10">
                     {passed 
                        ? "Architectural proficiency confirmed. Neural synthesis protocols successfully implemented."
                        : "Logic loops detected. System suggests further refinement of core AI ethics and architecture."
                     }
                 </p>
                
                 <div className="flex-shrink-0">
                    {passed ? (
                        <button 
                           onClick={() => setShowCareerMap(true)}
                           className="px-14 py-6 bg-brand-accent text-white font-black text-2xl hover:bg-brand-text transition-all btn-cut-br uppercase tracking-[0.2em] shadow-2xl flex items-center gap-4 mx-auto relative z-10 overflow-hidden"
                       >
                           <div className="absolute inset-0 glossy-shine"></div>
                           <BriefcaseIcon className="w-8 h-8"/>
                           STEM Career Map
                       </button>
                    ) : (
                       <button 
                           onClick={handleFinish}
                           className="px-12 py-5 liquid-button !rounded-[1.5rem] text-brand-text font-black text-xl hover:bg-brand-cta hover:text-white transition-all uppercase tracking-[0.2em] relative z-10"
                        >
                           Return to Hub
                        </button>
                    )}
                 </div>
             </div>
        </div>
      );
  }

  const currentQ = questions[currentIndex];

  return (
    <div className="fixed inset-0 bg-white/20 backdrop-blur-md z-[90] flex items-center justify-center p-4 font-orbitron no-scrollbar">
      <div className="liquid-glass !bg-white/80 w-full max-w-3xl flex flex-col h-auto max-h-[90vh] shadow-2xl overflow-hidden border-white/80 no-scrollbar">
        
        {/* Header - Fixed */}
        <div className="p-8 border-b border-white/40 bg-white/50 flex justify-between items-center relative flex-shrink-0">
            <div className="absolute inset-0 glossy-shine opacity-10"></div>
            <div className="relative z-10">
                <h2 className="text-2xl text-brand-text font-black uppercase tracking-tighter leading-none mb-1">Architecture Exam</h2>
                <div className="text-[10px] text-brand-accent font-black tracking-[0.4em] uppercase">Phase Certification {currentIndex + 1} / {questions.length}</div>
            </div>
            <div className="w-48 h-2 bg-white/40 rounded-full overflow-hidden border border-white/60 relative z-10 shadow-inner">
                <div 
                    className="h-full bg-brand-accent transition-all duration-700 ease-out shadow-[0_0_10px_rgba(0,102,255,0.4)]"
                    style={{ width: `${((currentIndex) / questions.length) * 100}%` }}
                ></div>
            </div>
        </div>

        {/* Body - Flexible with no scrollbars */}
        <div className="flex-grow p-10 overflow-hidden flex flex-col relative bg-transparent no-scrollbar">
             <p className="text-2xl text-brand-text font-black mb-8 leading-tight font-sans tracking-tight border-l-8 border-brand-accent pl-10 flex-shrink-0 text-balance">
                 {currentQ.question}
             </p>

             <div className="space-y-3 font-sans flex-grow flex flex-col justify-start">
                 {currentQ.options.map((opt, idx) => {
                     let stateClass = "liquid-button glass-pill text-brand-text";
                     if (isAnswered) {
                         if (idx === currentQ.correctIndex) stateClass = "border-green-500 bg-green-100 text-green-800 font-bold scale-102 shadow-lg";
                         else if (idx === selectedOption) stateClass = "border-red-500 bg-red-50 text-brand-cta opacity-80";
                         else stateClass = "opacity-30 grayscale scale-98";
                     }

                     return (
                        <button
                            key={idx}
                            disabled={isAnswered}
                            onClick={() => handleAnswer(idx)}
                            className={`w-full text-left p-5 rounded-full font-black text-base uppercase tracking-wide relative group transition-all overflow-hidden ${stateClass}`}
                        >
                            <div className="absolute inset-0 glossy-shine opacity-20"></div>
                            <span className="relative z-10">{opt}</span>
                        </button>
                     );
                 })}
             </div>

             {isAnswered && (
                 <div className="mt-6 p-6 bg-white/60 backdrop-blur-sm rounded-[1.5rem] border-2 border-white animate-fade-in shadow-xl relative overflow-hidden flex-shrink-0">
                     <div className="absolute inset-0 glossy-shine opacity-5"></div>
                     <p className="text-brand-text font-sans text-lg font-medium leading-relaxed italic line-clamp-3">{currentQ.explanation}</p>
                 </div>
             )}
        </div>

        {/* Footer - Fixed */}
        <div className="p-8 border-t border-white/40 bg-white/30 flex justify-end relative flex-shrink-0">
            <div className="absolute inset-0 glossy-shine opacity-5"></div>
            <button 
                disabled={!isAnswered}
                onClick={handleNext}
                className={`
                    px-12 py-4 font-black text-lg btn-cut-br uppercase tracking-[0.3em] transition-all relative z-10 shadow-2xl
                    ${isAnswered 
                        ? 'bg-brand-accent text-white hover:bg-brand-text cursor-pointer hover:scale-105 active:translate-y-1' 
                        : 'bg-white/40 text-slate-400 cursor-not-allowed opacity-50 border border-white/20'}
                `}
            >
                <div className="absolute inset-0 glossy-shine opacity-30"></div>
                {currentIndex === questions.length - 1 ? "FINALIZE" : "ADVANCE"}
                <ArrowRightIcon className="w-4 h-4 ml-3 inline-block"/>
            </button>
        </div>

      </div>
    </div>
  );
};
