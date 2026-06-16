import React from 'react';

export function calculateStats(treeRoot) {
  if (!treeRoot) {
    return { height: 0, nodeCount: 0, keyCount: 0, minKey: '-', maxKey: '-' };
  }

  let nodeCount = 0;
  let keyCount = 0;
  let minKey = null;
  let maxKey = null;

  function traverse(node) {
    if (!node) return 0;
    nodeCount++;
    keyCount += node.keys.length;

    node.keys.forEach(k => {
      if (minKey === null || k < minKey) minKey = k;
      if (maxKey === null || k > maxKey) maxKey = k;
    });

    let childHeights = node.children.map(traverse);
    return 1 + (childHeights.length > 0 ? Math.max(...childHeights) : 0);
  }

  const height = traverse(treeRoot);

  return {
    height,
    nodeCount,
    keyCount,
    minKey: minKey !== null ? minKey : '-',
    maxKey: maxKey !== null ? maxKey : '-'
  };
}

export default function StatsCard({ tree }) {
  const stats = calculateStats(tree);

  return (
    <div className="bg-gray-50 border-l-[3px] border-l-indigo-600 rounded-lg p-3.5 select-none border border-gray-200/60 shadow-sm">
      <h3 className="text-indigo-600 text-[10px] font-bold uppercase tracking-wider mb-2.5 flex items-center gap-1.5 font-sans">
        <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 animate-pulse"></span>
        Tree Properties
      </h3>
      
      <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
        <div className="flex flex-col border-b border-gray-100 pb-1">
          <span className="text-gray-500 text-[8px] uppercase tracking-wider font-semibold font-sans">Height</span>
          <span className="text-gray-900 font-mono font-bold text-sm leading-tight mt-0.5">{stats.height}</span>
        </div>
        <div className="flex flex-col border-b border-gray-100 pb-1">
          <span className="text-gray-500 text-[8px] uppercase tracking-wider font-semibold font-sans">Keys Count</span>
          <span className="text-gray-900 font-mono font-bold text-sm leading-tight mt-0.5">{stats.keyCount}</span>
        </div>
        <div className="flex flex-col border-b border-gray-100 pb-1">
          <span className="text-gray-500 text-[8px] uppercase tracking-wider font-semibold font-sans">Node Count</span>
          <span className="text-gray-900 font-mono font-bold text-sm leading-tight mt-0.5">{stats.nodeCount}</span>
        </div>
        <div className="flex flex-col border-b border-gray-100 pb-1">
          <span className="text-gray-500 text-[8px] uppercase tracking-wider font-semibold font-sans">Min Key</span>
          <span className="text-gray-900 font-mono font-bold text-sm leading-tight mt-0.5">{stats.minKey}</span>
        </div>
        <div className="flex flex-col col-span-2">
          <span className="text-gray-500 text-[8px] uppercase tracking-wider font-semibold font-sans">Max Key</span>
          <span className="text-gray-900 font-mono font-bold text-sm leading-tight mt-0.5">{stats.maxKey}</span>
        </div>
      </div>
    </div>
  );
}
