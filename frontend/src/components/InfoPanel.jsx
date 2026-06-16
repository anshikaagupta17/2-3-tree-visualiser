import React, { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';

export default function InfoPanel() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden font-sans transition-all duration-300 shadow-sm">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-3.5 bg-gray-50/50 hover:bg-gray-100/50 text-left transition-colors cursor-pointer select-none border-b border-gray-100"
      >
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-indigo-600" />
          <span className="text-gray-700 text-[10px] font-bold uppercase tracking-wider font-sans">
            2-3 Tree Study Guide
          </span>
        </div>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 text-gray-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-gray-400" />
        )}
      </button>

      {isOpen && (
        <div className="p-3.5 text-xs space-y-4 max-h-[300px] overflow-y-auto scrollbar">
          <div>
            <h4 className="text-gray-900 font-bold mb-1 font-sans text-[10px] tracking-wider uppercase">What is a 2-3 Tree?</h4>
            <p className="text-gray-600 leading-relaxed text-[11px] font-sans">
              A 2-3 tree is a self-balancing search tree structure where every node with children (internal node) has either two children (2-node) or three children (3-node).
            </p>
          </div>

          <div>
            <h4 className="text-gray-900 font-bold mb-1 font-sans text-[10px] tracking-wider uppercase">Core Properties:</h4>
            <ul className="list-disc list-inside text-gray-600 space-y-1 pl-1 text-[11px] font-sans">
              <li><strong className="text-gray-800">Perfect Balance:</strong> All leaf nodes are at the exact same depth.</li>
              <li><strong className="text-gray-800">2-Nodes:</strong> Contains 1 key, has 2 children.</li>
              <li><strong className="text-gray-800">3-Nodes:</strong> Contains 2 keys, has 3 children.</li>
            </ul>
          </div>

          <div>
            <h4 className="text-gray-900 font-bold mb-1 flex items-center gap-1 font-sans text-[10px] tracking-wider uppercase">
              Balanced Height:
              <div className="group relative inline-block cursor-help">
                <HelpCircle className="w-3.5 h-3.5 text-gray-400 inline" />
                <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 hidden group-hover:block bg-white border border-gray-200 text-[9px] text-gray-700 rounded-lg p-2.5 z-50 shadow-lg leading-normal">
                  Height grows ONLY when the root splits, causing all leaves to remain at the same level.
                </span>
              </div>
            </h4>
            <p className="text-gray-600 leading-relaxed text-[11px] font-sans">
              During insertion, splits cascade upwards. If the root splits, a new root is created, increasing the height of the tree by 1 for all branches simultaneously.
            </p>
          </div>

          <div className="border-t border-gray-100 pt-3">
            <h4 className="text-gray-900 font-bold mb-2 font-sans text-[10px] tracking-wider uppercase">Time Complexity:</h4>
            <div className="grid grid-cols-3 gap-2 text-center text-[9px] font-sans font-bold">
              <div className="bg-gray-50 border border-gray-100 p-1.5 rounded-lg">
                <div className="text-gray-400 uppercase text-[8px]">Search</div>
                <div className="text-indigo-600 font-bold mt-0.5">O(log n)</div>
              </div>
              <div className="bg-gray-50 border border-gray-100 p-1.5 rounded-lg">
                <div className="text-gray-400 uppercase text-[8px]">Insert</div>
                <div className="text-indigo-600 font-bold mt-0.5">O(log n)</div>
              </div>
              <div className="bg-gray-50 border border-gray-100 p-1.5 rounded-lg">
                <div className="text-gray-400 uppercase text-[8px]">Delete</div>
                <div className="text-indigo-600 font-bold mt-0.5">O(log n)</div>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-3">
            <h4 className="text-gray-900 font-bold mb-2 font-sans text-[10px] tracking-wider uppercase">Color Legend:</h4>
            <div className="space-y-2 text-[10px] font-sans">
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded bg-slate-50 border border-slate-500 shadow-sm"></span>
                <span className="text-gray-600">2-Node (1 key, 2 children)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded bg-slate-100 border border-slate-600 shadow-sm"></span>
                <span className="text-gray-600">3-Node (2 keys, 3 children)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded bg-amber-50 border border-amber-600 shadow-sm"></span>
                <span className="text-gray-600">Traversal / Comparing</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded bg-green-50 border border-green-600 shadow-sm"></span>
                <span className="text-gray-600">Found / Success</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded bg-red-50 border border-red-600 shadow-sm"></span>
                <span className="text-gray-600">Not Found / Underflow</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
