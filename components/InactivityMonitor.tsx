import React, { useEffect, useState, useCallback } from 'react';

interface InactivityMonitorProps {
  isActive: boolean;
  onTimeout: () => void;
  onActivity: () => void;
}

export const InactivityMonitor: React.FC<InactivityMonitorProps> = ({ isActive, onTimeout, onActivity }) => {
  const [showWarning, setShowWarning] = useState(false);
  const [countdown, setCountdown] = useState(30);

  // 3 minutes in ms
  const INACTIVITY_LIMIT = 3 * 60 * 1000;
  // 30 seconds warning
  const WARNING_DURATION = 30 * 1000;

  useEffect(() => {
    if (!isActive) return;

    let warningTimer: ReturnType<typeof setTimeout>;
    let finalTimer: ReturnType<typeof setTimeout>;

    const resetTimers = () => {
      clearTimeout(warningTimer);
      clearTimeout(finalTimer);
      setShowWarning(false);
      setCountdown(30);

      warningTimer = setTimeout(() => {
        setShowWarning(true);
        // Start countdown for final timeout
        let remaining = 30;
        const interval = setInterval(() => {
          remaining -= 1;
          setCountdown(remaining);
          if (remaining <= 0) clearInterval(interval);
        }, 1000);

        finalTimer = setTimeout(() => {
          clearInterval(interval);
          onTimeout();
        }, WARNING_DURATION);
      }, INACTIVITY_LIMIT);
    };

    // Initial setup
    resetTimers();

    const handleUserActivity = () => {
      if (showWarning) {
        // If warning is shown, user explicitly clicked "I'm here", handled by button
        return;
      }
      onActivity();
      resetTimers();
    };

    window.addEventListener('mousemove', handleUserActivity);
    window.addEventListener('keydown', handleUserActivity);
    window.addEventListener('click', handleUserActivity);

    return () => {
      clearTimeout(warningTimer);
      clearTimeout(finalTimer);
      window.removeEventListener('mousemove', handleUserActivity);
      window.removeEventListener('keydown', handleUserActivity);
      window.removeEventListener('click', handleUserActivity);
    };
  }, [isActive, onTimeout, onActivity, showWarning]);

  if (!showWarning) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 animate-fade-in">
      <div className="bg-navy-light border-2 border-neon-red p-8 rounded-lg max-w-md text-center shadow-[0_0_30px_rgba(255,7,58,0.5)]">
        <h2 className="text-2xl font-bold text-neon-red mb-4">Are you still there?</h2>
        <p className="text-beige mb-6">Resetting game in <span className="text-gold-highlight font-mono text-xl">{countdown}</span> seconds.</p>
        <button
          onClick={() => {
            setShowWarning(false);
            onActivity();
          }}
          className="bg-cyan-tech text-navy-base font-bold py-3 px-8 rounded hover:bg-white transition-colors"
        >
          Keep Playing
        </button>
      </div>
    </div>
  );
};