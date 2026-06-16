import React from 'react';
import { motion } from 'framer-motion';

export default function TreeNode({ 
  node, 
  highlightColor, 
  isHighlighted, 
  isSubtreeSelected,
  onClick,
  onHover
}) {
  const is3Node = node.keys.length > 1;
  const height = node.height || 40;
  const width = node.width || (is3Node ? 130 : 80);

  const handleMouseEnter = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onHover({
      visible: true,
      x: rect.left + window.scrollX + width / 2,
      y: rect.top + window.scrollY - 10,
      content: {
        type: is3Node ? '3-Node' : '2-Node',
        keys: node.keys,
        depth: node.depth,
        childrenCount: is3Node ? 3 : 2
      }
    });
  };

  const handleMouseLeave = () => {
    onHover({ visible: false, x: 0, y: 0, content: null });
  };

  // Base colors for clean Light SaaS design (Slate/Charcoal theme)
  let borderStroke = '#64748b'; // slate-500
  let nodeFill = '#f8fafc'; // slate-50
  let textClass = 'fill-slate-800'; // charcoal text
  let glowFilter = 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.05))';
  let pulseClass = '';

  if (is3Node) {
    borderStroke = '#475569'; // slate-600
    nodeFill = '#f1f5f9'; // slate-100
    textClass = 'fill-slate-800';
  }

  // Highlight status overrides (soft SaaS semantic colors)
  if (isHighlighted) {
    pulseClass = 'animate-pulseGlow';
    if (highlightColor === 'green') {
      // Success / Found
      borderStroke = '#16a34a'; // green-600
      nodeFill = '#f0fdf4'; // green-50
      textClass = 'fill-green-800';
      glowFilter = 'drop-shadow(0 0 6px rgba(22, 163, 74, 0.25))';
    } else if (highlightColor === 'red') {
      // Danger / Delete / Underflow
      borderStroke = '#dc2626'; // red-600
      nodeFill = '#fef2f2'; // red-50
      textClass = 'fill-red-800';
      glowFilter = 'drop-shadow(0 0 6px rgba(220, 38, 38, 0.25))';
    } else if (highlightColor === 'yellow') {
      // Comparison / Traversal: Soft Amber
      borderStroke = '#d97706'; // amber-600
      nodeFill = '#fffbeb'; // amber-50
      textClass = 'fill-amber-800';
      glowFilter = 'drop-shadow(0 0 6px rgba(217, 119, 6, 0.25))';
    } else if (highlightColor === 'blue') {
      // Sibling rotations / Merges: Soft Indigo
      borderStroke = '#4f46e5'; // indigo-600
      nodeFill = '#f5f3ff'; // violet-50
      textClass = 'fill-indigo-800';
      glowFilter = 'drop-shadow(0 0 6px rgba(79, 70, 229, 0.25))';
    } else if (highlightColor === 'cyan') {
      // Promotion / Insertion: Soft Blue
      borderStroke = '#2563eb'; // blue-600
      nodeFill = '#eff6ff'; // blue-50
      textClass = 'fill-blue-800';
      glowFilter = 'drop-shadow(0 0 6px rgba(37, 99, 235, 0.25))';
    }
  } else if (isSubtreeSelected) {
    // Subtree selection highlighted with soft purple outline
    borderStroke = '#8b5cf6'; // purple-500
    nodeFill = '#faf5ff'; // purple-50
    glowFilter = 'drop-shadow(0 0 6px rgba(139, 92, 246, 0.25))';
    textClass = 'fill-purple-800';
  }

  return (
    <g>
      <motion.g
        initial={{ scale: 0, opacity: 0, x: node.x, y: node.y }}
        animate={{ scale: 1, opacity: 1, x: node.x, y: node.y }}
        exit={{ scale: 0, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 140, damping: 18 }}
        onClick={() => onClick(node.id)}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="cursor-pointer select-none"
      >
        {/* Subtle pulsing shadow ring behind node on highlight */}
        {isHighlighted && (
          <rect
            x={-width / 2}
            y={-height / 2}
            width={width}
            height={height}
            rx={8}
            fill="none"
            stroke={borderStroke}
            strokeWidth={2.5}
            className={pulseClass}
            style={{ color: borderStroke }}
          />
        )}

        {/* Main Node Rectangle */}
        <rect
          x={-width / 2}
          y={-height / 2}
          width={width}
          height={height}
          rx={8}
          fill={nodeFill}
          stroke={borderStroke}
          strokeWidth={1.5}
          className="transition-all duration-300"
          style={{ filter: glowFilter }}
        />

        {/* Node Key Text (Space Mono Font for numerical values) */}
        {!is3Node ? (
          <text
            textAnchor="middle"
            alignmentBaseline="central"
            className={`${textClass} text-[13px] font-bold font-mono antialiased transition-all duration-300`}
            y={1}
          >
            {node.keys[0]}
          </text>
        ) : (
          <g>
            {/* Left Key */}
            <text
              textAnchor="middle"
              alignmentBaseline="central"
              className={`${textClass} text-[13px] font-bold font-mono antialiased transition-all duration-300`}
              x={-width / 4}
              y={1}
            >
              {node.keys[0]}
            </text>

            {/* Vertical Divider */}
            <line
              x1={0}
              y1={-height / 2 + 5}
              x2={0}
              y2={height / 2 - 5}
              stroke="#cbd5e1" // slate-300
              strokeWidth={1}
              strokeDasharray="2,2"
            />

            {/* Right Key */}
            <text
              textAnchor="middle"
              alignmentBaseline="central"
              className={`${textClass} text-[13px] font-bold font-mono antialiased transition-all duration-300`}
              x={width / 4}
              y={1}
            >
              {node.keys[1]}
            </text>
          </g>
        )}
      </motion.g>
    </g>
  );
}
