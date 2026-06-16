import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GraduationCap, Keyboard, Play, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import ControlPanel from './components/ControlPanel';
import TreeCanvas from './components/TreeCanvas';
import StepLog from './components/StepLog';
import { useTreeAPI } from './hooks/useTreeAPI';
import { useAnimationPlayer } from './hooks/useAnimationPlayer';

export default function App() {
  const { insertKey, deleteKey, searchKey, resetTree, getTree } = useTreeAPI();
  
  // React UI States
  const [tree, setTree] = useState(null);
  const [steps, setSteps] = useState([]);
  const [speed, setSpeed] = useState('medium');
  const [apiLoading, setApiLoading] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'info' }); // 'info' | 'green' | 'magenta' | 'amber'
  const [showShortcuts, setShowShortcuts] = useState(false);

  // Initialize Animation Player hook
  const {
    currentStepIndex,
    currentStep,
    isPlaying,
    play,
    pause,
    next,
    prev,
    jumpTo,
    loadSteps
  } = useAnimationPlayer(steps, speed);

  // Fetch initial tree structure
  const fetchTree = useCallback(async () => {
    setApiLoading(true);
    try {
      const res = await getTree();
      setTree(res.tree);
    } catch (err) {
      showToast('Could not fetch tree structure from backend.', 'magenta');
    } finally {
      setApiLoading(false);
    }
  }, [getTree]);

  useEffect(() => {
    fetchTree();
  }, [fetchTree]);

  // Display Toast Utility
  const showToast = (message, type = 'info') => {
    setToast({ visible: true, message, type });
    setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 3000);
  };

  // Keyboard Shortcuts listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (
        e.target.tagName === 'INPUT' || 
        e.target.tagName === 'TEXTAREA' || 
        e.target.isContentEditable
      ) {
        return;
      }

      if (e.code === 'ArrowLeft') {
        e.preventDefault();
        prev();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        next();
      } else if (e.code === 'Space') {
        e.preventDefault();
        if (isPlaying) pause();
        else play();
      } else if (e.code === 'KeyK') {
        e.preventDefault();
        setShowShortcuts(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, prev, next, play, pause]);

  // SINGLE OPERATION HANDLERS
  const handleInsert = async (key) => {
    setApiLoading(true);
    try {
      const res = await insertKey(key);
      if (res.steps && res.steps.length > 0) {
        setSteps(res.steps);
        loadSteps(res.steps);
      }
      if (res.success) {
        setTree(res.finalTree);
      } else {
        showToast(res.error || 'Key already exists.', 'magenta');
      }
    } catch (err) {
      showToast(err.message || 'Insertion failed.', 'magenta');
    } finally {
      setApiLoading(false);
    }
  };

  const handleDelete = async (key) => {
    setApiLoading(true);
    try {
      const res = await deleteKey(key);
      if (res.steps && res.steps.length > 0) {
        setSteps(res.steps);
        loadSteps(res.steps);
      }
      if (res.success) {
        setTree(res.finalTree);
      } else {
        showToast(res.error || 'Deletion failed.', 'magenta');
      }
    } catch (err) {
      showToast(err.message || 'Deletion failed.', 'magenta');
    } finally {
      setApiLoading(false);
    }
  };

  const handleSearch = async (key) => {
    setApiLoading(true);
    try {
      const res = await searchKey(key);
      if (res.steps && res.steps.length > 0) {
        setSteps(res.steps);
        loadSteps(res.steps);
      }
      if (!res.found) {
        showToast(`Key ${key} was not found.`, 'magenta');
      } else {
        showToast(`Key ${key} found!`, 'green');
      }
    } catch (err) {
      showToast(err.message || 'Search failed.', 'magenta');
    } finally {
      setApiLoading(false);
    }
  };

  const handleReset = async () => {
    setApiLoading(true);
    try {
      await resetTree();
      setTree(null);
      setSteps([]);
      loadSteps([]);
      showToast('Tree reset complete.', 'green');
    } catch (err) {
      showToast('Reset failed.', 'magenta');
    } finally {
      setApiLoading(false);
    }
  };

  // MULTI-STEP CONCATENATED ACTIONS (for Presets & Bulk input)
  const handleBulkInsert = async (keys) => {
    setApiLoading(true);
    try {
      await resetTree();
      let allSteps = [];
      let finalState = null;

      for (let key of keys) {
        const res = await insertKey(key);
        if (res.steps && res.steps.length > 0) {
          allSteps = [...allSteps, ...res.steps];
        }
        if (res.success) {
          finalState = res.finalTree;
        }
      }

      setSteps(allSteps);
      loadSteps(allSteps);
      setTree(finalState);
      showToast(`Presets loaded: ${keys.length} items.`, 'green');
    } catch (err) {
      showToast('Bulk terminal load failed.', 'magenta');
    } finally {
      setApiLoading(false);
    }
  };

  const handleLoadPreset = (type) => {
    if (type === 'sample') {
      handleBulkInsert([10, 20, 30, 40, 50, 60, 70]);
    } else if (type === 'splits') {
      handleBulkInsert([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    }
  };

  // Determine current tree snapshot to render on canvas
  const displayTree = currentStep ? currentStep.tree : tree;
  const highlightNodes = currentStep ? currentStep.highlight.nodes : [];
  const highlightColor = currentStep ? currentStep.highlight.color : 'yellow';

  // Get Toast Border Color & Icon
  const getToastColors = (type) => {
    switch (type) {
      case 'green': return 'border-l-green-500 text-green-600';
      case 'magenta': return 'border-l-red-500 text-red-650';
      case 'amber': return 'border-l-amber-500 text-amber-600';
      default: return 'border-l-indigo-500 text-indigo-600';
    }
  };

  const getToastIcon = (type) => {
    switch (type) {
      case 'green': return <CheckCircle className="w-4 h-4 shrink-0" />;
      case 'magenta': return <AlertTriangle className="w-4 h-4 shrink-0" />;
      case 'amber': return <AlertTriangle className="w-4 h-4 shrink-0" />;
      default: return <Info className="w-4 h-4 shrink-0" />;
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-gray-50 text-gray-900 overflow-hidden font-sans select-none relative">
      
      {/* Header Area (Minimalist Navbar) */}
      <header className="h-[60px] bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0 relative shadow-sm z-20">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h1 className="font-sans text-md font-extrabold tracking-tight text-gray-950 flex items-center gap-2 select-none">
              2-3 Tree Visualizer
            </h1>
            <p className="text-[9px] text-gray-500 font-sans uppercase tracking-widest font-semibold mt-0.5">
              ALGORITHM VISUALIZER — ADA PROJECT
            </p>
          </div>
        </div>

        {/* Header Right (Badge & Shortcuts trigger) */}
        <div className="flex items-center gap-3">
          {/* Complexity Badge O(log n) */}
          <div className="flex items-center gap-1.5 px-3 py-1 bg-indigo-50 border border-indigo-200 rounded-full font-sans font-bold text-[10px] text-indigo-700">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
            O(log n)
          </div>

          <button
            onClick={() => setShowShortcuts(prev => !prev)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg text-[10px] font-sans font-semibold text-gray-600 hover:text-gray-900 transition-all cursor-pointer shadow-sm"
          >
            <Keyboard className="w-3.5 h-3.5 text-indigo-600" />
            <span className="uppercase">Shortcuts (K)</span>
          </button>
        </div>
      </header>

      {/* Main content Layout (3-panels) */}
      <main className="flex-1 flex overflow-hidden min-h-0 relative flex-col md:flex-row bg-gray-50">
        
        {/* Left Panel - Controls */}
        <ControlPanel
          onInsert={handleInsert}
          onDelete={handleDelete}
          onSearch={handleSearch}
          onReset={handleReset}
          onBulkInsert={handleBulkInsert}
          onLoadPreset={handleLoadPreset}
          speed={speed}
          setSpeed={setSpeed}
          loading={apiLoading}
          tree={tree}
        />

        {/* Center Panel - SVG Canvas */}
        <TreeCanvas
          tree={displayTree}
          highlightNodes={highlightNodes}
          highlightColor={highlightColor}
        />

        {/* Right Panel - Steps Log */}
        <div className="w-full md:w-[320px] md:min-w-[320px] md:max-w-[320px]">
          <StepLog
            steps={steps}
            currentStepIndex={currentStepIndex}
            isPlaying={isPlaying}
            onPlay={play}
            onPause={pause}
            onNext={next}
            onPrev={prev}
            onJumpTo={jumpTo}
          />
        </div>
      </main>

      {/* Keyboard Shortcuts Modal Overlay */}
      <AnimatePresence>
        {showShortcuts && (
          <div className="absolute inset-0 bg-black/45 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-gray-200 w-full max-w-sm rounded-xl p-5 shadow-xl font-sans"
            >
              <div className="flex justify-between items-center border-b border-gray-100 pb-2.5 mb-4">
                <span className="text-indigo-600 text-[11px] font-bold uppercase tracking-wider flex items-center gap-2 font-sans">
                  <Keyboard className="w-4 h-4" />
                  Terminal Shortcuts
                </span>
                <button
                  onClick={() => setShowShortcuts(false)}
                  className="text-gray-400 hover:text-gray-700 text-[10px] cursor-pointer font-bold"
                >
                  [CLOSE]
                </button>
              </div>

              <div className="space-y-4 text-xs font-sans text-gray-600">
                <div className="flex justify-between items-center pb-1 border-b border-gray-100/60">
                  <span>Stream Play / Pause</span>
                  <span className="px-2 py-1 bg-gray-50 border border-gray-200 rounded-md text-[10px] text-gray-800 font-bold font-mono">Spacebar</span>
                </div>
                <div className="flex justify-between items-center pb-1 border-b border-gray-100/60">
                  <span>Frame Forward</span>
                  <span className="px-2 py-1 bg-gray-50 border border-gray-200 rounded-md text-[10px] text-gray-800 font-bold font-mono">Right Arrow</span>
                </div>
                <div className="flex justify-between items-center pb-1 border-b border-gray-100/60">
                  <span>Frame Backward</span>
                  <span className="px-2 py-1 bg-gray-50 border border-gray-200 rounded-md text-[10px] text-gray-800 font-bold font-mono">Left Arrow</span>
                </div>
                <div className="flex justify-between items-center pb-1 border-b border-gray-100/60">
                  <span>Toggle Shortcuts Menu</span>
                  <span className="px-2 py-1 bg-gray-50 border border-gray-200 rounded-md text-[10px] text-gray-800 font-bold font-mono">K</span>
                </div>
                <div className="flex justify-between items-center border-t border-gray-100 pt-3.5">
                  <span className="font-bold text-gray-800">Execute Active Operation</span>
                  <span className="px-2 py-1 bg-gray-50 border border-gray-200 rounded-md text-[10px] text-gray-800 font-bold font-mono">Enter</span>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Stacked toast notifications (stacked at bottom-right) */}
      <div className="absolute bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none select-none max-w-sm">
        <AnimatePresence>
          {toast.visible && (
            <motion.div
              initial={{ opacity: 0, x: 50, y: 10 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              exit={{ opacity: 0, x: 30, scale: 0.95 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg border-l-[4px] bg-white border border-gray-200 shadow-md font-sans text-xs leading-relaxed ${getToastColors(toast.type)}`}
            >
              {getToastIcon(toast.type)}
              <span className="font-medium text-gray-800">{toast.message}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
