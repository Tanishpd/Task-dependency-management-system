/**
 * TASK 5: Graph Layout Algorithm
 * Implements hierarchical layout for task dependency graph
 * 
 * Algorithm: Level-based hierarchical layout (top to bottom)
 * - Tasks with no dependencies are at the top (level 0)
 * - Tasks that depend on level N tasks are at level N+1
 * - Positions nodes to avoid overlaps
 */

/**
 * Calculate hierarchical layout for graph nodes
 * 
 * @param {Array} nodes - Array of node objects {id, dependencies[]}
 * @param {number} canvasWidth - Width of canvas for positioning
 * @param {number} canvasHeight - Height of canvas for positioning
 * @returns {Array} - Nodes with added x, y, level properties
 */
export const calculateHierarchicalLayout = (nodes, canvasWidth, canvasHeight) => {
  if (nodes.length === 0) return [];

  const NODE_WIDTH = 120;
  const NODE_HEIGHT = 60;
  const LEVEL_HEIGHT = 120; // Vertical spacing between levels
  const NODE_SPACING = 20;  // Horizontal spacing between nodes

  // Step 1: Assign levels to each node using BFS
  const nodeLevels = new Map();
  const nodeMap = new Map(nodes.map(n => [n.id, n]));
  
  // Find root nodes (nodes with no dependencies)
  const rootNodes = nodes.filter(n => !n.dependencies || n.dependencies.length === 0);
  
  // Initialize root nodes at level 0
  rootNodes.forEach(n => nodeLevels.set(n.id, 0));
  
  // BFS to assign levels to remaining nodes
  const queue = [...rootNodes.map(n => n.id)];
  const visited = new Set(queue);
  
  while (queue.length > 0) {
    const currentId = queue.shift();
    const currentLevel = nodeLevels.get(currentId);
    
    // Find all nodes that depend on current node
    nodes.forEach(node => {
      if (node.dependencies && node.dependencies.includes(currentId)) {
        if (!visited.has(node.id)) {
          // Assign level = max(dependency levels) + 1
          const depLevels = node.dependencies
            .filter(depId => nodeLevels.has(depId))
            .map(depId => nodeLevels.get(depId));
          
          if (depLevels.length === node.dependencies.length) {
            const level = Math.max(...depLevels) + 1;
            nodeLevels.set(node.id, level);
            queue.push(node.id);
            visited.add(node.id);
          }
        }
      }
    });
  }
  
  // Assign default level to any remaining nodes (orphaned or circular)
  nodes.forEach(n => {
    if (!nodeLevels.has(n.id)) {
      nodeLevels.set(n.id, 0);
    }
  });

  // Step 2: Group nodes by level
  const levelGroups = new Map();
  nodes.forEach(n => {
    const level = nodeLevels.get(n.id);
    if (!levelGroups.has(level)) {
      levelGroups.set(level, []);
    }
    levelGroups.get(level).push(n);
  });

  // Step 3: Calculate positions for each node
  const maxLevel = Math.max(...nodeLevels.values());
  const positionedNodes = [];

  levelGroups.forEach((nodesInLevel, level) => {
    const numNodes = nodesInLevel.length;
    const totalWidth = numNodes * NODE_WIDTH + (numNodes - 1) * NODE_SPACING;
    const startX = (canvasWidth - totalWidth) / 2;
    const y = 80 + level * LEVEL_HEIGHT; // Top padding + level spacing

    nodesInLevel.forEach((node, index) => {
      positionedNodes.push({
        ...node,
        x: startX + index * (NODE_WIDTH + NODE_SPACING) + NODE_WIDTH / 2,
        y: y,
        width: NODE_WIDTH,
        height: NODE_HEIGHT,
        level: level,
      });
    });
  });

  return positionedNodes;
};

/**
 * Check if a point is inside a node
 */
export const isPointInNode = (x, y, node) => {
  return (
    x >= node.x - node.width / 2 &&
    x <= node.x + node.width / 2 &&
    y >= node.y - node.height / 2 &&
    y <= node.y + node.height / 2
  );
};
