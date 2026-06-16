import React, { useState } from 'react';
import { Play, RotateCcw, Database, Activity, Sparkles } from 'lucide-react';
import StatsCard from './StatsCard';
import InfoPanel from './InfoPanel';

export default function ControlPanel({
  onInsert,
  onDelete,
  onSearch,
  onReset,
  onBulkInsert,
  onLoadPreset,
  speed,
  setSpeed,
  loading,
  tree
}) {
  const [activeTab, setActiveTab] = useState('insert'); // 'insert' | 'delete' | 'search'
  const [inputValue, setInputValue] = useState('');
  const [bulkValue, setBulkValue] = useState('');
  const [validationError, setValidationError] = useState('');
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const validateInput = (val) => {
    if (!val.trim()) {
      return 'Value is required.';
    }
    const num = Number(val);
    if (isNaN(num) || !Number.isInteger(num)) {
      return 'Must be an integer.';
    }
    if (num < -999 || num > 9999) {
      return 'Must be between -999 and 9999.';
    }
    return '';
  };

  const handleInputChange = (e) => {
    const val = e.target.value;
    setInputValue(val);
    if (validationError) {
      setValidationError(validateInput(val));
    }
  };

  const handleExecute = (e) => {
    e.preventDefault();
    const error = validateInput(inputValue);
    if (error) {
      setValidationError(error);
      return;
    }

    setValidationError('');
    const key = parseInt(inputValue, 10);
    
    if (activeTab === 'insert') {
      onInsert(key);
    } else if (activeTab === 'delete') {
      onDelete(key);
    } else if (activeTab === 'search') {
      onSearch(key);
    }
    
    setInputValue('');
  };

  const handleBulkExecute = () => {
    if (!bulkValue.trim()) return;
    const parts = bulkValue.split(',');
    const keys = [];
    let err = false;

    for (let part of parts) {
      const trimmed = part.trim();
      if (!trimmed) continue;
      const num = Number(trimmed);
      if (isNaN(num) || !Number.isInteger(num) || num < -999 || num > 9999) {
        setValidationError(`Invalid bulk value: "${trimmed}". Must be integers -999 to 9999.`);
        err = true;
        break;
      }
      keys.push(parseInt(trimmed, 10));
    }

    if (!err && keys.length > 0) {
      setValidationError('');
      onBulkInsert(keys);
      setBulkValue('');
    }
  };

  // Speed slider values mapping
  const speedVal = speed === 'slow' ? 1 : speed === 'medium' ? 2 : 3;
  const handleSpeedChange = (e) => {
    const val = parseInt(e.target.value, 10);
    if (val === 1) setSpeed('slow');
    else if (val === 2) setSpeed('medium');
    else setSpeed('fast');
  };

  // Tab colors matching the professional Indigo system
  const getTabStyle = (tab) => {
    if (activeTab !== tab) {
      return 'text-gray-500 border-transparent hover:text-gray-800';
    }
    return 'text-indigo-600 border-indigo-600 font-semibold';
  };

  const getActionButtonStyle = () => {
    // Standard SaaS Indigo action button colors
    if (activeTab === 'delete') {
      return 'bg-red-600 hover:bg-red-700 text-white shadow-sm';
    }
    if (activeTab === 'search') {
      return 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm';
    }
    return 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm';
  };

  return (
    <div className="w-[300px] min-w-[300px] bg-white border border-gray-200 rounded-xl p-5 m-4 flex flex-col gap-5 overflow-y-auto scrollbar select-none shadow-sm z-10">
      
      {/* Operation Tabs */}
      <div className="border-b border-gray-100 flex text-xs font-sans select-none">
        {['insert', 'delete', 'search'].map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setActiveTab(tab);
              setValidationError('');
            }}
            disabled={loading}
            className={`flex-1 py-2.5 text-center uppercase tracking-wider border-b-2 transition-all cursor-pointer ${getTabStyle(tab)}`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Numeric Input form */}
      <form onSubmit={handleExecute} className="flex flex-col gap-3">
        <div className="relative">
          <input
            type="text"
            value={inputValue}
            onChange={handleInputChange}
            disabled={loading}
            placeholder="Enter integer..."
            className={`w-full bg-gray-50 border ${
              validationError ? 'border-red-400' : 'border-gray-200 focus:border-indigo-500'
            } rounded-lg px-3 py-2.5 text-center text-md font-mono font-bold text-gray-900 focus:outline-none transition-all focus:ring-2 focus:ring-indigo-100`}
          />
          {validationError && (
            <span className="text-[10px] font-sans text-red-500 mt-1.5 block text-center uppercase tracking-wider font-semibold">
              {validationError}
            </span>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`w-full py-2.5 font-sans text-xs uppercase tracking-wider rounded-lg transition-all font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 hover:scale-[1.01] active:scale-[0.98] ${getActionButtonStyle()}`}
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          Run {activeTab}
        </button>
      </form>

      {/* Bulk Input */}
      <div className="flex flex-col gap-2 border-t border-gray-100 pt-4">
        <label className="text-[10px] uppercase font-bold text-gray-500 tracking-wider flex items-center gap-1.5 font-sans">
          <Database className="w-3.5 h-3.5 text-indigo-500" />
          Bulk Operation
        </label>
        <textarea
          rows="2"
          value={bulkValue}
          onChange={(e) => setBulkValue(e.target.value)}
          disabled={loading}
          placeholder="e.g. 10, 20, 30, 40"
          className="w-full bg-gray-50 border border-gray-200 focus:border-indigo-500 rounded-lg px-2.5 py-2 text-xs font-mono text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-colors resize-none"
        />
        <button
          onClick={handleBulkExecute}
          disabled={loading || !bulkValue.trim()}
          className="w-full py-2 bg-gray-100 hover:bg-gray-200 border border-gray-200 text-[10px] font-sans uppercase font-bold tracking-wider rounded-lg transition-all cursor-pointer text-gray-700 disabled:opacity-50"
        >
          Parse & Run Bulk
        </button>
      </div>

      {/* Speed Control */}
      <div className="flex flex-col gap-2.5 border-t border-gray-100 pt-4">
        <label className="text-[10px] uppercase font-bold text-gray-500 tracking-wider flex items-center justify-between font-sans">
          <span className="flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-indigo-500" />
            Playback Speed
          </span>
          <span className="text-indigo-600 font-semibold font-sans capitalize">{speed}</span>
        </label>
        <div className="px-1 pt-1 pb-1">
          <input
            type="range"
            min="1"
            max="3"
            step="1"
            value={speedVal}
            onChange={handleSpeedChange}
            className="speed-slider cursor-pointer"
          />
          <div className="flex justify-between text-[8px] font-bold text-gray-400 mt-2.5 uppercase font-sans tracking-wider">
            <span>Slow</span>
            <span>Medium</span>
            <span>Fast</span>
          </div>
        </div>
      </div>

      {/* Presets */}
      <div className="flex flex-col gap-2 border-t border-gray-100 pt-4">
        <label className="text-[10px] uppercase font-bold text-gray-500 tracking-wider flex items-center gap-1.5 font-sans">
          <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
          Preset Scenarios
        </label>
        <div className="flex flex-col gap-1.5 text-[10px] font-sans">
          <button
            onClick={() => onLoadPreset('sample')}
            disabled={loading}
            className="w-full text-left px-3 py-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg transition-colors flex items-center justify-between cursor-pointer text-gray-700"
          >
            <span>Load Sample Tree</span>
            <span className="text-[8px] text-gray-400 font-mono">(10..70)</span>
          </button>
          <button
            onClick={() => onLoadPreset('splits')}
            disabled={loading}
            className="w-full text-left px-3 py-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg transition-colors flex items-center justify-between cursor-pointer text-gray-700"
          >
            <span>Worst Case Splits</span>
            <span className="text-[8px] text-gray-400 font-mono">(1..9)</span>
          </button>
        </div>
      </div>

      {/* Stats Card */}
      <div className="border-t border-gray-100 pt-4">
        <StatsCard tree={tree} />
      </div>

      {/* Reset Tree button (Destructive actions get soft red borders) */}
      <div className="mt-auto border-t border-gray-100 pt-4">
        {showResetConfirm ? (
          <div className="flex flex-col gap-2 bg-red-50 border border-red-200 p-2.5 rounded-lg font-sans">
            <span className="text-[10px] text-red-700 font-semibold leading-tight text-center uppercase tracking-wider">
              CONFIRM RESET?
            </span>
            <div className="flex gap-1.5 text-[9px] font-bold uppercase tracking-wider">
              <button
                type="button"
                onClick={() => {
                  onReset();
                  setShowResetConfirm(false);
                }}
                className="flex-1 py-1.5 bg-red-600 text-white rounded-md cursor-pointer hover:bg-red-700 transition-colors"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 py-1.5 bg-white border border-gray-200 text-gray-500 rounded-md cursor-pointer hover:text-gray-700 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowResetConfirm(true)}
            disabled={loading}
            className="w-full py-2 bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 text-[10px] uppercase font-bold tracking-wider rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 hover:scale-[1.01]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Tree
          </button>
        )}
      </div>

      {/* Study Guide info */}
      <InfoPanel />
    </div>
  );
}
