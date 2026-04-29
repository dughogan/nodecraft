
import React, { useState, useEffect } from 'react';
import { EthicalQuestion } from '../types';
import { CheckCircleIcon, XCircleIcon, SparklesIcon, ArrowUturnLeftIcon } from '@heroicons/react/24/solid';
import { audioManager } from '../utils/audio';

interface QuizModalProps {
  questions: EthicalQuestion[];
  usedQuestionIds: string[];
  currentPoints: number;
  targetPoints: number;
  isAllUnlocked: boolean;
  onAddPoints: (points: number, correct: boolean) => void;
  onQuestionUsed: (id: string) => void;
  onResetHistory: () => void;
  onClose: () => void;
}

export const QuizModal: React.FC<QuizModalProps> = ({ 
  questions, 
  usedQuestionIds,
  currentPoints, 
  targetPoints, 
  isAllUnlocked,
  onAddPoints, 
  onQuestionUsed,
  onResetHistory,
  onClose 
}) => {
  const [currentQuestion, setCurrentQuestion] = useState<EthicalQuestion | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showSuccessAnim, setShowSuccessAnim] = useState(false);

  useEffect(() => {
    if (!currentQuestion && questions.length > 0) pickRandomQuestion();
  }, [questions]);

  useEffect(() => {
    if (!isAllUnlocked && targetPoints > 0 && currentPoints >= targetPoints && !showSuccessAnim && hasAnswered && isCorrect) {
        setShowSuccessAnim(true);
        audioManager.playUnlock();
    }
  }, [currentPoints, targetPoints, isAllUnlocked, showSuccessAnim, hasAnswered, isCorrect]);

  useEffect(() => {
      if (showSuccessAnim) {
          const timer = setTimeout(() => onClose(), 3000);
          return () => clearTimeout(timer);
      }
  }, [showSuccessAnim, onClose]);

  const pickRandomQuestion = () => {
    // Filter out questions that have been used by ID
    let available = questions.filter(q => !usedQuestionIds.includes(q.id));
    
    // If all questions have been used, reset the history
    if (available.length === 0) {
        onResetHistory();
        available = questions;
    }
    
    if (available.length === 0) return; 
    const random = available[Math.floor(Math.random() * available.length)];
    setCurrentQuestion(random);
    setSelectedOption(null);
    setHasAnswered(false);
    setIsCorrect(false);
    onQuestionUsed(random.id);
  };

  const handleAnswer = (index: number) => {
    if (hasAnswered || !currentQuestion) return;
    setSelectedOption(index);
    setHasAnswered(true);
    const correct = index === currentQuestion.correctIndex;
    setIsCorrect(correct);
    if (correct) {
      audioManager.playCorrect();
      onAddPoints(currentQuestion.points, true);
    } else {
        audioManager.playError();
        onAddPoints(0, false); 
    }
  };

  if (showSuccessAnim) {
      return (
        <div onClick={onClose} className="fixed inset-0 bg-brand-bg/80 backdrop-blur-2xl z-50 flex items-center justify-center flex-col font-orbitron cursor-pointer animate-fade-in">
            <SparklesIcon className="w-20 h-20 text-brand-accent mb-6 animate-bounce" />
            <h1 className="text-6xl font-black text-brand-text text-center uppercase tracking-tighter">COMPUTE<br/>ADDED</h1>
            <p className="mt-8 text-sm text-brand-subtext uppercase tracking-widest text-center">Neural pathways synthesized.</p>
        </div>
      );
  }

  if (!currentQuestion) return null;

  return (
    <div className="fixed inset-0 bg-white/20 backdrop-blur-md z-50 flex items-center justify-center p-4 font-orbitron animate-fade-in">
      <div className={`liquid-glass !bg-white/80 w-full max-w-xl transition-all duration-500 flex flex-col h-auto max-h-[90vh] overflow-hidden shadow-2xl border-white/80 no-scrollbar`}>
        {/* Header Section - Locked Height */}
        <div className="p-6 bg-white/50 border-b border-white/60 flex justify-between items-center relative flex-shrink-0">
            <div className="absolute inset-0 glossy-shine opacity-10"></div>
            <div className="flex flex-col">
                <h2 className="text-[10px] text-brand-text font-black uppercase tracking-[0.4em] relative z-10 opacity-60 mb-1">Ethical Processing Unit</h2>
                <div className="h-1 w-12 bg-brand-accent rounded-full"></div>
            </div>
            <div className="text-brand-accent font-black text-[11px] relative z-10 px-4 py-1.5 rounded-full bg-white/80 border border-white shadow-sm">
                +{currentQuestion.points} <span className="opacity-70">RESOURCES</span>
            </div>
        </div>
        
        {/* Body Content - Flexible but no scrollbars */}
        <div className="relative flex-grow flex flex-col bg-transparent px-10 py-8 justify-center overflow-hidden no-scrollbar">
            {!hasAnswered ? (
                <div className="flex flex-col h-full justify-center">
                    <p className="text-2xl text-brand-text font-black leading-tight font-sans tracking-tight mb-8 text-balance">
                        {currentQuestion.question}
                    </p>
                    <div className="space-y-3">
                        {currentQuestion.options.map((opt, idx) => (
                        <button 
                          key={idx} 
                          onClick={() => handleAnswer(idx)} 
                          className="w-full text-left p-5 liquid-button glass-pill text-brand-text font-black text-[13px] uppercase tracking-wider relative group overflow-hidden"
                        >
                            <div className="absolute inset-0 glossy-shine opacity-30 group-hover:opacity-60 transition-opacity"></div>
                            <div className="flex items-center gap-4">
                                <div className="w-5 h-5 rounded-full border-2 border-brand-accent/30 flex items-center justify-center group-hover:border-brand-accent transition-colors">
                                    <div className="w-2 h-2 rounded-full bg-brand-accent scale-0 group-hover:scale-100 transition-transform"></div>
                                </div>
                                <span className="relative z-10 flex-grow">{opt}</span>
                            </div>
                        </button>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center h-full text-center animate-fade-in py-4">
                     <div className={`mb-6 p-5 rounded-full bg-white shadow-xl ${isCorrect ? 'text-green-500' : 'text-brand-cta'} ring-4 ring-white/40`}>
                         {isCorrect ? <CheckCircleIcon className="w-16 h-16 animate-pulse"/> : <XCircleIcon className="w-16 h-16"/>}
                     </div>
                     <h3 className={`text-3xl font-black mb-3 uppercase tracking-tighter ${isCorrect ? 'text-green-600' : 'text-brand-cta'}`}>{isCorrect ? 'CORRECT!' : 'INCORRECT!'}</h3>
                     <p className="text-brand-subtext text-base leading-relaxed font-sans font-medium mb-10 italic max-w-sm mx-auto">{currentQuestion.explanation}</p>
                     <button onClick={() => pickRandomQuestion()} className="px-12 py-4 font-black text-base transition-all btn-cut-br uppercase tracking-[0.2em] text-white shadow-2xl bg-brand-accent relative group overflow-hidden">
                        <div className="absolute inset-0 glossy-shine"></div>
                        Next Question
                     </button>
                </div>
            )}
        </div>
        
        {/* Footer Action - Locked Height */}
        <div className="p-8 text-center border-t border-white/60 bg-white/30 relative flex-shrink-0">
            <div className="absolute inset-0 glossy-shine opacity-10"></div>
            <button 
              onClick={onClose} 
              className="px-12 py-5 rounded-2xl bg-brand-accent text-white text-sm font-black uppercase tracking-[0.2em] hover:bg-brand-text transition-all shadow-2xl relative z-10 group overflow-hidden flex items-center gap-3 mx-auto"
            >
              <ArrowUturnLeftIcon className="w-5 h-5"/>
              RETURN TO WORKFLOW
              <div className="absolute inset-0 glossy-shine opacity-20"></div>
            </button>
        </div>
      </div>
    </div>
  );
};
