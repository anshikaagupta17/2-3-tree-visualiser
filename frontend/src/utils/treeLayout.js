import * as d3 from 'd3';

/**
 * Computes x, y coordinates for all nodes in the 2-3 Tree.
 * Returns lists of nodes and edges (links) with coordinates.
 * 
 * @param {Object} treeRoot - The root node from the backend.
 * @param {Object} options - Custom visual sizes.
 */
export function computeTreeLayout(treeRoot, options = {}) {
  if (!treeRoot) {
    return { nodes: [], links: [] };
  }

  const nodeWidth2Node = options.nodeWidth2Node || 80;
  const nodeWidth3Node = options.nodeWidth3Node || 140;
  const nodeHeight = options.nodeHeight || 50;
  
  // Vertical spacing between levels
  const levelHeight = options.levelHeight || 120;
  // Base sibling distance
  const siblingDistance = options.siblingDistance || 160;

  // 1. Construct hierarchy
  const root = d3.hierarchy(treeRoot, d => d.children);

  // 2. Compute tree layout using D3
  // D3 tree layout uses depth-based positions. We use nodeSize to keep distances constant.
  const treeLayout = d3.tree()
    .nodeSize([siblingDistance, levelHeight]);

  treeLayout(root);

  // 3. Process node layout details
  const nodes = [];
  const nodesMap = new Map();

  root.descendants().forEach(d => {
    const is3Node = d.data.keys.length > 1;
    const width = is3Node ? nodeWidth3Node : nodeWidth2Node;
    
    // We swap x and y if we want a vertical layout (D3 tree default x is horizontal, y is vertical)
    const nodeX = d.x;
    const nodeY = d.y + 40; // Shift down slightly from top boundary

    const processedNode = {
      id: d.data.id,
      keys: d.data.keys,
      isLeaf: d.data.isLeaf,
      x: nodeX,
      y: nodeY,
      width: width,
      height: nodeHeight,
      depth: d.depth,
      hasParent: !!d.parent
    };

    nodes.push(processedNode);
    nodesMap.set(d.data.id, processedNode);
  });

  // 4. Process link layout with offset edge anchors
  const links = [];
  root.links().forEach(link => {
    const sourceNode = nodesMap.get(link.source.data.id);
    const targetNode = nodesMap.get(link.target.data.id);

    if (sourceNode && targetNode) {
      // Custom edge attachment point based on parent type and child index
      const parentKeys = sourceNode.keys;
      const childCount = link.source.children.length;
      const childIdx = link.source.children.indexOf(link.target);
      
      let sourceXOffset = 0;

      if (parentKeys.length === 1) {
        // 2-node: 2 children. Left offset = -18px, Right offset = +18px
        sourceXOffset = childIdx === 0 ? -18 : 18;
      } else if (parentKeys.length === 2) {
        // 3-node: 3 children. Left = -40px, Middle = 0, Right = +40px
        if (childIdx === 0) sourceXOffset = -40;
        else if (childIdx === 1) sourceXOffset = 0;
        else if (childIdx === 2) sourceXOffset = 40;
      }

      links.push({
        id: `link-${sourceNode.id}-${targetNode.id}`,
        source: {
          id: sourceNode.id,
          x: sourceNode.x + sourceXOffset,
          y: sourceNode.y + nodeHeight / 2 // Bottom anchor of parent
        },
        target: {
          id: targetNode.id,
          x: targetNode.x,
          y: targetNode.y - nodeHeight / 2 // Top anchor of child
        }
      });
    }
  });

  return { nodes, links };
}
