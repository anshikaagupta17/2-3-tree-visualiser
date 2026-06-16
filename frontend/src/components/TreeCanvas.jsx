import React, { useRef, useEffect, useState, useCallback } from 'react';
import * as d3 from 'd3';
import { motion, AnimatePresence } from 'framer-motion';
import { ZoomIn, ZoomOut, Maximize2, HelpCircle } from 'lucide-react';
import TreeNode from './TreeNode';
import { computeTreeLayout } from '../utils/treeLayout';

export default function TreeCanvas({ 
  tree, 
  highlightNodes = [], 
  highlightColor = 'yellow' 
}) {
  const svgRef = useRef(null);
  const gRef = useRef(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [tooltip, setTooltip] = useState({ visible: false, x: 0, y: 0, content: null });
  const [selectedSubtreeIds, setSelectedSubtreeIds] = useState(new Set());

  // Handle auto-sizing of SVG canvas container
  useEffect(() => {
    const handleResize = () => {
      if (svgRef.current && svgRef.current.parentElement) {
        const { clientWidth, clientHeight } = svgRef.current.parentElement;
        setDimensions({
          width: clientWidth || 800,
          height: clientHeight || 600
        });
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize();
    
    const t = setTimeout(handleResize, 100);

    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(t);
    };
  }, []);

  // Compute Layout coordinates from backend tree format
  const { nodes, links } = computeTreeLayout(tree, {
    nodeWidth2Node: 80,
    nodeWidth3Node: 130,
    nodeHeight: 40,
    levelHeight: 110,
    siblingDistance: 160
  });

  const nodeMap = new Map(nodes.map(n => [n.id, n]));

  // Setup D3 Zoom & Pan
  const zoomRef = useRef(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    const g = d3.select(gRef.current);

    const zoom = d3.zoom()
      .scaleExtent([0.15, 3])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    zoomRef.current = zoom;
    svg.call(zoom);

    // Initial centering of tree
    if (nodes.length > 0) {
      const xs = nodes.map(n => n.x);
      const ys = nodes.map(n => n.y);
      const minX = Math.min(...xs);
      const maxX = Math.max(...xs);
      const minY = Math.min(...ys);
      const maxY = Math.max(...ys);

      const treeWidth = maxX - minX;
      const midX = minX + treeWidth / 2;
      
      const scale = Math.min(1.2, dimensions.height / (maxY - minY + 200));
      const transform = d3.zoomIdentity
        .translate(dimensions.width / 2 - midX * scale, 80)
        .scale(scale);

      svg.transition().duration(600).call(zoom.transform, transform);
    } else {
      const transform = d3.zoomIdentity.translate(0, 0).scale(1);
      svg.call(zoom.transform, transform);
    }
  }, [tree, dimensions.width, dimensions.height, nodes.length === 0]);

  // Zoom Button Handlers
  const handleZoomIn = () => {
    if (zoomRef.current && svgRef.current) {
      d3.select(svgRef.current).transition().duration(250).call(zoomRef.current.scaleBy, 1.3);
    }
  };

  const handleZoomOut = () => {
    if (zoomRef.current && svgRef.current) {
      d3.select(svgRef.current).transition().duration(250).call(zoomRef.current.scaleBy, 0.7);
    }
  };

  const handleZoomReset = () => {
    if (zoomRef.current && svgRef.current && nodes.length > 0) {
      const svg = d3.select(svgRef.current);
      const xs = nodes.map(n => n.x);
      const ys = nodes.map(n => n.y);
      const minX = Math.min(...xs);
      const maxX = Math.max(...xs);
      const minY = Math.min(...ys);
      const maxY = Math.max(...ys);

      const treeWidth = maxX - minX;
      const midX = minX + treeWidth / 2;
      
      const scale = Math.min(1.0, dimensions.height / (maxY - minY + 200));
      const transform = d3.zoomIdentity
        .translate(dimensions.width / 2 - midX * scale, 80)
        .scale(scale);

      svg.transition().duration(400).call(zoomRef.current.transform, transform);
    }
  };

  // Find all children recursively for subtree selection
  const findSubtreeIds = useCallback((nodeId, currentNode) => {
    if (!currentNode) return [];
    if (currentNode.id === nodeId) {
      const ids = [];
      const gather = (n) => {
        if (!n) return;
        ids.push(n.id);
        n.children.forEach(gather);
      };
      gather(currentNode);
      return ids;
    }
    for (let child of currentNode.children) {
      const result = findSubtreeIds(nodeId, child);
      if (result.length > 0) return result;
    }
    return [];
  }, []);

  const handleNodeClick = (nodeId) => {
    const isAlreadySelected = selectedSubtreeIds.has(nodeId);
    if (isAlreadySelected) {
      setSelectedSubtreeIds(new Set());
    } else {
      const ids = findSubtreeIds(nodeId, tree);
      setSelectedSubtreeIds(new Set(ids));
    }
  };

  // Reset subtree selection if tree structure changes
  useEffect(() => {
    setSelectedSubtreeIds(new Set());
  }, [tree]);

  // Cubic Bezier curve calculator for elegant visual paths
  const getCurvePath = (link) => {
    const sx = link.source.x;
    const sy = link.source.y;
    const tx = link.target.x;
    const ty = link.target.y;
    const midY = (sy + ty) / 2;
    return `M ${sx} ${sy} C ${sx} ${midY}, ${tx} ${midY}, ${tx} ${ty}`;
  };

  return (
    <div className="flex-1 h-full relative overflow-hidden bg-gray-50 border border-gray-200 rounded-xl select-none flex items-center justify-center p-6 m-4 shadow-sm">
      {/* Zoom controls float */}
      <div className="absolute top-4 right-4 flex gap-1.5 z-10">
        <button
          onClick={handleZoomIn}
          className="p-2.5 bg-white border border-gray-200 hover:border-indigo-500 text-gray-700 rounded-lg cursor-pointer transition-all hover:scale-105 active:scale-95 shadow-sm flex items-center justify-center"
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4 text-gray-600" />
        </button>
        <button
          onClick={handleZoomOut}
          className="p-2.5 bg-white border border-gray-200 hover:border-indigo-500 text-gray-700 rounded-lg cursor-pointer transition-all hover:scale-105 active:scale-95 shadow-sm flex items-center justify-center"
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4 text-gray-600" />
        </button>
        <button
          onClick={handleZoomReset}
          className="p-2.5 bg-white border border-gray-200 hover:border-indigo-500 text-gray-700 rounded-lg cursor-pointer transition-all hover:scale-105 active:scale-95 shadow-sm flex items-center justify-center"
          title="Fit to Screen"
        >
          <Maximize2 className="w-4 h-4 text-gray-600" />
        </button>
      </div>

      {/* Dynamic Subtree Highlight alert */}
      {selectedSubtreeIds.size > 0 && (
        <div className="absolute top-4 left-4 z-10 bg-white border border-purple-200 px-3.5 py-2 rounded-lg font-sans text-xs text-purple-700 flex items-center gap-2 shadow-sm">
          <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse"></span>
          <span>Subtree Selected: <strong className="font-semibold">{selectedSubtreeIds.size} nodes</strong></span>
          <button 
            onClick={() => setSelectedSubtreeIds(new Set())}
            className="hover:text-purple-900 underline cursor-pointer font-bold ml-1.5"
          >
            Clear
          </button>
        </div>
      )}

      {/* SVG canvas */}
      <svg
        ref={svgRef}
        width={dimensions.width}
        height={dimensions.height}
        className="outline-none"
      >
        <g ref={gRef}>
          {/* 1. Render Edges (Links) - solid, clean slate-gray lines */}
          <g>
            {links.map((link) => {
              const isSubLinkSelected = 
                selectedSubtreeIds.has(link.source.id) && 
                selectedSubtreeIds.has(link.target.id);
              
              let edgeStroke = '#cbd5e1'; // slate-300
              if (isSubLinkSelected) {
                edgeStroke = '#8b5cf6'; // purple-500
              }
                
              return (
                <path
                  key={link.id}
                  d={getCurvePath(link)}
                  fill="none"
                  stroke={edgeStroke}
                  strokeWidth={isSubLinkSelected ? 2.2 : 1.5}
                  strokeOpacity={isSubLinkSelected ? 0.9 : 0.8}
                  className="transition-all duration-300"
                />
              );
            })}
          </g>

          {/* 2. Render Nodes */}
          <g>
            <AnimatePresence>
              {nodes.map((node) => {
                const isHighlighted = highlightNodes.includes(node.id);
                const isSubtreeSelected = selectedSubtreeIds.has(node.id);
                
                return (
                  <TreeNode
                    key={node.id}
                    node={node}
                    isHighlighted={isHighlighted}
                    highlightColor={highlightColor}
                    isSubtreeSelected={isSubtreeSelected}
                    onClick={handleNodeClick}
                    onHover={setTooltip}
                  />
                );
              })}
            </AnimatePresence>
          </g>
        </g>
      </svg>

      {/* Styled Interactive Tooltip (Frosted White Paper) */}
      <AnimatePresence>
        {tooltip.visible && tooltip.content && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute z-50 bg-white border border-gray-200 p-3.5 rounded-lg shadow-lg font-sans text-xs w-52 pointer-events-none"
            style={{ 
              left: tooltip.x - 104,
              top: tooltip.y - 124
            }}
          >
            <div className="text-slate-800 font-bold mb-2 border-b border-gray-100 pb-1.5 tracking-wider text-center text-[10px]">
              {tooltip.content.keys.length > 1 ? '3-NODE' : '2-NODE'}
            </div>
            <div className="space-y-1.5 text-gray-600">
              <div className="flex justify-between">
                <span>Keys:</span>
                <span className="text-gray-950 font-bold font-mono">[{tooltip.content.keys.join(', ')}]</span>
              </div>
              <div className="flex justify-between">
                <span>Depth Level:</span>
                <span className="text-gray-950 font-mono font-medium">{tooltip.content.depth}</span>
              </div>
              <div className="flex justify-between">
                <span>Children Count:</span>
                <span className="text-gray-950 font-mono font-medium">{tooltip.content.childrenCount}</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty State */}
      {nodes.length === 0 && (
        <div className="absolute text-center max-w-sm pointer-events-none select-none px-4 flex flex-col items-center">
          <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-3">
            <HelpCircle className="w-6 h-6 text-slate-400" />
          </div>
          <h3 className="font-sans text-sm font-semibold text-slate-800 mb-1 tracking-wide uppercase">
            Tree Visualization Canvas
          </h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Insert a value in the control panel to begin visualizing the 2-3 Tree structure.
          </p>
        </div>
      )}
    </div>
  );
}
