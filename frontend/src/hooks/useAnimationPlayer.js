import { useState, useEffect, useCallback, useRef } from 'react';

export function useAnimationPlayer(steps = [], speedOption = 'medium') {
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const timerRef = useRef(null);

  // Speed options mapping
  const speedDelays = {
    slow: 1500,
    medium: 800,
    fast: 300
  };

  const delay = speedDelays[speedOption] || 800;

  // Clear timers on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const pause = useCallback(() => {
    setIsPlaying(false);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const next = useCallback(() => {
    if (steps.length === 0) return;
    setCurrentStepIndex((prev) => {
      if (prev < steps.length - 1) {
        return prev + 1;
      } else {
        setIsPlaying(false); // Stop playing at the end
        return prev;
      }
    });
  }, [steps.length]);

  const prev = useCallback(() => {
    if (steps.length === 0) return;
    setCurrentStepIndex((prev) => (prev > 0 ? prev - 1 : prev));
  }, [steps.length]);

  const jumpTo = useCallback((index) => {
    if (steps.length === 0) return;
    if (index >= 0 && index < steps.length) {
      setCurrentStepIndex(index);
    }
  }, [steps.length]);

  const play = useCallback(() => {
    if (steps.length === 0) return;
    
    // If we're at the end, restart from step 0
    if (currentStepIndex >= steps.length - 1) {
      setCurrentStepIndex(0);
    }
    
    setIsPlaying(true);
  }, [steps.length, currentStepIndex]);

  // Effect to handle automatic transitions
  useEffect(() => {
    if (!isPlaying) return;

    if (currentStepIndex >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }

    timerRef.current = setTimeout(() => {
      next();
    }, delay);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [isPlaying, currentStepIndex, steps.length, delay, next]);

  // Reset player state when new steps are loaded
  const loadSteps = useCallback((newSteps) => {
    pause();
    if (newSteps && newSteps.length > 0) {
      setCurrentStepIndex(0);
    } else {
      setCurrentStepIndex(-1);
    }
  }, [pause]);

  const currentStep = steps[currentStepIndex] || null;

  return {
    currentStepIndex,
    currentStep,
    isPlaying,
    play,
    pause,
    next,
    prev,
    jumpTo,
    loadSteps,
    totalSteps: steps.length,
    setCurrentStepIndex
  };
}
