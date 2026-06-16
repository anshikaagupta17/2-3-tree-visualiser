import React, { useEffect, useRef } from 'react';
import { 
  Play, Pause, ChevronLeft, ChevronRight, Copy, Check, 
  Search, Scissors, RefreshCw, CheckCircle2, XCircle, PlusCircle, Trash2, GitMerge 
} from 'lucide-react';

export default function StepLog({ 
  steps, 
  currentStepIndex, 
  isPlaying, 
  onPlay, 
  onPause, 
  onNext, 
  onPrev, 
  onJumpTo 
}) {
  const [copied, setCopied] = React.useState(false);
  const activeStepRef = useRef(null);

  // Scroll active step into view
  useEffect(() => {
    if (activeStepRef.current) {
      activeStepRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }
  }, [currentStepIndex]);

  const getActionIcon = (action) => {
    switch (action) {
      case 'traverse':
      case 'compare':
        return <Search className="w-3.5 h-3.5 text-amber-500" />;
      case 'split':
        return <Scissors className="w-3.5 h-3.5 text-blue-500" />;
      case 'rotate':
        return <RefreshCw className="w-3.5 h-3.5 text-indigo-500" />;
      case 'merge':
        return <GitMerge className="w-3.5 h-3.5 text-indigo-500" />;
      case 'found':
        return <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />;
      case 'notFound':
        return <XCircle className="w-3.5 h-3.5 text-red-500" />;
      case 'insert':
        return <PlusCircle className="w-3.5 h-3.5 text-indigo-600" />;
      case 'delete':
        return <Trash2 className="w-3.5 h-3.5 text-red-600" />;
      default:
        return <Search className="w-3.5 h-3.5 text-gray-400" />;
    }
  };

  const getActionColor = (action) => {
    switch (action) {
      case 'traverse':
      case 'compare':
        return '#f59e0b'; // amber-500
      case 'split':
        return '#3b82f6'; // blue-500
      case 'rotate':
      case 'merge':
        return '#6366f1'; // indigo-500
      case 'found':
        return '#10b981'; // green-500
      case 'notFound':
      case 'delete':
        return '#ef4444'; // red-500
      case 'insert':
        return '#4f46e5'; // indigo-600
      default:
        return '#9ca3af'; // gray-400
    }
  };

  const copyToClipboard = () => {
    if (steps.length === 0) return;
    const text = steps
      .map((step, idx) => `Step ${idx + 1}: [${step.action.toUpperCase()}] ${step.message}`)
      .join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const progressPercent = steps.length > 0 
    ? ((currentStepIndex + 1) / steps.length) * 100 
    : 0;

  return (
    <div className="flex flex-col h-full bg-white border border-gray-200 rounded-xl overflow-hidden font-sans select-none shadow-sm z-10 m-4 ml-0">
      
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-gray-50/50 border-b border-gray-150">
        <h2 className="text-gray-800 text-xs font-bold uppercase tracking-wider font-sans">
          Explanation Logs
        </h2>
        {steps.length > 0 && (
          <button
            onClick={copyToClipboard}
            className="flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-semibold text-gray-600 hover:text-indigo-600 border border-gray-200 hover:border-indigo-500 rounded-md transition-all cursor-pointer bg-white shadow-sm"
            title="Copy log to clipboard"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-green-600" />
                <span className="text-green-600 uppercase">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span className="uppercase">Copy Log</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Progress Bar */}
      {steps.length > 0 && (
        <div className="h-[3px] w-full bg-gray-100">
          <div 
            className="h-full progress-fill animate-shimmer transition-all duration-300 shadow-sm"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      )}

      {/* Steps List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2.5 max-h-[calc(100vh-320px)] md:max-h-[none] scrollbar">
        {steps.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-8 text-gray-450">
            <Search className="w-8 h-8 opacity-35 mb-3.5 text-indigo-400" />
            <p className="text-[12px] font-semibold text-gray-700">Awaiting operations.</p>
            <p className="text-[11px] text-gray-500 mt-1.5 leading-relaxed">
              Run an insertion or deletion to view step-by-step explanations.
            </p>
          </div>
        ) : (
          steps.map((step, idx) => {
            const isActive = idx === currentStepIndex;
            const actionColor = getActionColor(step.action);
            
            return (
              <div
                key={idx}
                ref={isActive ? activeStepRef : null}
                onClick={() => onJumpTo(idx)}
                style={{ 
                  borderLeftColor: isActive ? '#4f46e5' : actionColor 
                }}
                className={`p-3 border-l-[3px] rounded-r-lg transition-all duration-150 cursor-pointer ${
                  isActive 
                    ? 'bg-indigo-50/50 text-gray-900 border-l-indigo-600 shadow-sm' 
                    : 'bg-transparent text-gray-600 hover:bg-gray-50/50'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {/* Badge */}
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md font-mono ${
                    isActive ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-550'
                  }`}>
                    {idx + 1}
                  </span>
                  
                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-1.5 select-none">
                      {getActionIcon(step.action)}
                      <span className="text-[9px] uppercase font-bold tracking-widest font-sans" style={{ color: actionColor }}>
                        {step.action}
                      </span>
                    </div>
                    <p className="text-[11px] leading-relaxed break-words font-sans text-gray-650 font-normal">
                      {step.message}
                    </p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Playback Controls Footer */}
      {steps.length > 0 && (
        <div className="p-4 bg-gray-50/70 border-t border-gray-150 flex flex-col gap-3">
          {/* Step indicator */}
          <div className="flex items-center justify-between text-[10px] text-gray-500 px-1 font-sans font-semibold tracking-wider uppercase">
            <span>Progress</span>
            <span className="font-bold text-gray-900 font-mono">
              {currentStepIndex + 1} / {steps.length}
            </span>
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={onPrev}
              disabled={currentStepIndex <= 0}
              className="w-9 h-9 flex items-center justify-center text-gray-600 disabled:opacity-30 disabled:pointer-events-none rounded-full bg-white border border-gray-200 hover:border-indigo-500 hover:text-indigo-600 transition-all cursor-pointer active:scale-95 shadow-sm"
              title="Previous Step"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {isPlaying ? (
              <button
                onClick={onPause}
                className="w-10 h-10 flex items-center justify-center bg-indigo-50 border border-indigo-200 text-indigo-600 hover:bg-indigo-100 rounded-full shadow-sm transition-all cursor-pointer active:scale-95"
                title="Pause Stream"
              >
                <Pause className="w-5 h-5 fill-current" />
              </button>
            ) : (
              <button
                onClick={onPlay}
                className="w-10 h-10 flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-md transition-all cursor-pointer active:scale-95"
                title="Play Stream"
              >
                <Play className="w-5 h-5 fill-current" />
              </button>
            )}

            <button
              onClick={onNext}
              disabled={currentStepIndex >= steps.length - 1}
              className="w-9 h-9 flex items-center justify-center text-gray-600 disabled:opacity-30 disabled:pointer-events-none rounded-full bg-white border border-gray-200 hover:border-indigo-500 hover:text-indigo-600 transition-all cursor-pointer active:scale-95 shadow-sm"
              title="Next Step"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
