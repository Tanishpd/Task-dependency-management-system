/**
 * TASK 5: Graph Renderer
 * Canvas drawing logic for dependency graph visualization
 * 
 * Fulfills requirements:
 * - Use HTML5 Canvas (no external graph libraries)
 * - Display tasks as nodes (circles/rectangles)
 * - Draw edges (lines with arrows) showing dependencies
 * - Color code nodes by status: pending (gray), in_progress (blue), completed (green), blocked (red)
 * - Click on node to highlight its dependencies
 * - Basic zoom in/out functionality
 */

import { STATUS_COLORS } from '../utils/constants';

/**
 * Draw arrow head for dependency edges with better visibility
 */
const drawArrowHead = (ctx, fromX, fromY, toX, toY, color) => {
  const headLength = 20;
  const angle = Math.atan2(toY - fromY, toX - fromX);

  ctx.save();
  ctx.fillStyle = color;
  
  // Draw main arrowhead
  ctx.beginPath();
  ctx.moveTo(toX, toY);
  ctx.lineTo(
    toX - headLength * Math.cos(angle - Math.PI / 6),
    toY - headLength * Math.sin(angle - Math.PI / 6)
  );
  ctx.lineTo(
    toX - headLength * Math.cos(angle + Math.PI / 6),
    toY - headLength * Math.sin(angle + Math.PI / 6)
  );
  ctx.closePath();
  ctx.fill();
  
  // Draw outline for better visibility
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  
  ctx.restore();
};

/**
 * Draw directional arrow indicator on edge - positioned at node border
 */
const drawEdgeArrows = (ctx, fromNode, toNode, isHighlighted = false) => {
  const arrowColor = isHighlighted ? '#1E40AF' : '#000000';
  
  // Node dimensions
  const NODE_WIDTH = 140;
  const NODE_HEIGHT = 70;
  const halfW = NODE_WIDTH / 2;
  const halfH = NODE_HEIGHT / 2;
  
  // Direction from source to target
  const dx = toNode.x - fromNode.x;
  const dy = toNode.y - fromNode.y;
  const distance = Math.sqrt(dx * dx + dy * dy);
  
  if (distance === 0) return;
  
  // Normalized direction
  const dirX = dx / distance;
  const dirY = dy / distance;
  
  // Find intersection with target node rectangle border
  // Using parametric line: p(t) = fromNode + t * direction
  // We need to find where this intersects the target rectangle
  let closestT = distance;
  
  // Check all 4 edges of target rectangle
  // Right edge: toNode.x + halfW
  if (dirX !== 0) {
    const t = (toNode.x + halfW - fromNode.x) / dirX;
    const checkY = fromNode.y + t * dirY;
    if (t > 0 && Math.abs(checkY - toNode.y) <= halfH) {
      closestT = Math.min(closestT, t);
    }
  }
  
  // Left edge: toNode.x - halfW
  if (dirX !== 0) {
    const t = (toNode.x - halfW - fromNode.x) / dirX;
    const checkY = fromNode.y + t * dirY;
    if (t > 0 && Math.abs(checkY - toNode.y) <= halfH) {
      closestT = Math.min(closestT, t);
    }
  }
  
  // Bottom edge: toNode.y + halfH
  if (dirY !== 0) {
    const t = (toNode.y + halfH - fromNode.y) / dirY;
    const checkX = fromNode.x + t * dirX;
    if (t > 0 && Math.abs(checkX - toNode.x) <= halfW) {
      closestT = Math.min(closestT, t);
    }
  }
  
  // Top edge: toNode.y - halfH
  if (dirY !== 0) {
    const t = (toNode.y - halfH - fromNode.y) / dirY;
    const checkX = fromNode.x + t * dirX;
    if (t > 0 && Math.abs(checkX - toNode.x) <= halfW) {
      closestT = Math.min(closestT, t);
    }
  }
  
  // Position arrow just before the border intersection
  const arrowOffset = 8; // Distance before border
  const finalT = Math.max(0, closestT - arrowOffset);
  const x = fromNode.x + finalT * dirX;
  const y = fromNode.y + finalT * dirY;
  
  // Calculate angle
  const angle = Math.atan2(dy, dx);
  
  // Draw arrow
  const arrowSize = 16;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  
  // Black arrow
  ctx.fillStyle = arrowColor;
  ctx.beginPath();
  ctx.moveTo(arrowSize, 0);
  ctx.lineTo(-arrowSize / 3, -arrowSize / 1.2);
  ctx.lineTo(-arrowSize / 5, 0);
  ctx.lineTo(-arrowSize / 3, arrowSize / 1.2);
  ctx.closePath();
  ctx.fill();
  
  // White outline
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2;
  ctx.stroke();
  
  ctx.restore();
};

/**
 * Draw a single edge (dependency connection) - WITHOUT arrows
 */
const drawEdge = (ctx, fromNode, toNode, isHighlighted = false) => {
  const color = isHighlighted ? '#3B82F6' : '#CBD5E1';
  const lineWidth = isHighlighted ? 4 : 2.5;

  ctx.save();
  
  // Draw shadow for depth
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
  ctx.lineWidth = lineWidth + 2;
  ctx.beginPath();
  ctx.moveTo(fromNode.x, fromNode.y);
  ctx.lineTo(toNode.x, toNode.y);
  ctx.stroke();
  
  // Draw main line with gradient
  const gradient = ctx.createLinearGradient(fromNode.x, fromNode.y, toNode.x, toNode.y);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, color + (isHighlighted ? 'FF' : 'CC'));

  
  ctx.strokeStyle = gradient;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(fromNode.x, fromNode.y);
  ctx.lineTo(toNode.x, toNode.y);
  ctx.stroke();
  
  ctx.restore();

  // Draw arrow head pointing from fromNode to toNode (fromNode depends on toNode)
  drawArrowHead(ctx, fromNode.x, fromNode.y, toNode.x, toNode.y, color);
};

/**
 * Draw a single node (task)
 */
const drawNode = (ctx, node, isHighlighted = false, isSelected = false, isDragging = false) => {
  const { x, y, width, height, title, status } = node;
  
  // Get status color
  const statusColor = STATUS_COLORS[status]?.graph || '#9CA3AF';
  
  ctx.save();
  
  // Draw node shadow (more prominent when dragging)
  ctx.shadowColor = isDragging ? 'rgba(0, 0, 0, 0.4)' : 'rgba(0, 0, 0, 0.15)';
  ctx.shadowBlur = isDragging ? 12 : 8;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = isDragging ? 4 : 2;
  
  // Background with gradient
  const bgGradient = ctx.createLinearGradient(x - width / 2, y - height / 2, x - width / 2, y + height / 2);
  if (isDragging) {
    bgGradient.addColorStop(0, '#FECACA');
    bgGradient.addColorStop(1, '#FCA5A5');
  } else if (isSelected) {
    bgGradient.addColorStop(0, '#FFFBEB');
    bgGradient.addColorStop(1, '#FEF3C7');
  } else {
    bgGradient.addColorStop(0, '#FFFFFF');
    bgGradient.addColorStop(1, '#F9FAFB');
  }
  
  ctx.fillStyle = bgGradient;
  ctx.beginPath();
  ctx.roundRect(x - width / 2, y - height / 2, width, height, 8);
  ctx.fill();
  
  // Border with glow effect
  const borderColor = isDragging ? '#DC2626' : (isHighlighted || isSelected ? '#3B82F6' : statusColor);
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = isDragging ? 4 : (isHighlighted || isSelected ? 3 : 2.5);
  ctx.beginPath();
  ctx.roundRect(x - width / 2, y - height / 2, width, height, 8);
  ctx.stroke();
  
  // Glow effect if highlighted, selected, or dragging
  if (isHighlighted || isSelected || isDragging) {
    ctx.strokeStyle = borderColor + '40';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.roundRect(x - width / 2, y - height / 2, width, height, 8);
    ctx.stroke();
  }
  
  // Status indicator (colored bar on left with rounded corners)
  ctx.fillStyle = statusColor;
  ctx.beginPath();
  ctx.roundRect(x - width / 2, y - height / 2, 5, height, [4, 0, 0, 4]);
  ctx.fill();
  
  // Task title with emoji prefix by status
  const statusEmojis = {
    'pending': '⏳',
    'in_progress': '⚙️',
    'completed': '✅',
    'blocked': '🚫'
  };
  
  ctx.fillStyle = '#1F2937';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  
  const maxWidth = width - 20;
  let displayTitle = title;
  const emoji = statusEmojis[status] || '📝';
  const titleWithEmoji = emoji + ' ' + displayTitle;
  
  if (ctx.measureText(titleWithEmoji).width > maxWidth) {
    displayTitle = displayTitle;
    while (ctx.measureText(emoji + ' ' + displayTitle + '...').width > maxWidth && displayTitle.length > 0) {
      displayTitle = displayTitle.slice(0, -1);
    }
    displayTitle += '...';
  }
  
  ctx.fillText(emoji + ' ' + displayTitle, x, y - 8);
  
  // Task ID with better styling
  ctx.font = 'bold 10px sans-serif';
  ctx.fillStyle = statusColor;
  ctx.fillText(`#${node.id}`, x, y + 10);
  
  ctx.restore();
};

/**
 * Main render function for the graph
 */
export const renderGraph = (canvas, nodes, edges, selectedNodeId = null, zoom = 1, offsetX = 0, offsetY = 0, draggingNodeId = null) => {
  const ctx = canvas.getContext('2d');
  
  // Clear canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Apply zoom and pan transformations
  ctx.save();
  ctx.translate(offsetX, offsetY);
  ctx.scale(zoom, zoom);
  
  // Create node map for quick lookup
  const nodeMap = new Map(nodes.map(n => [n.id, n]));
  
  // Determine which edges to highlight
  const highlightedEdges = new Set();
  if (selectedNodeId !== null) {
    const selectedNode = nodeMap.get(selectedNodeId);
    if (selectedNode) {
      // Highlight edges from selected node to its dependencies
      selectedNode.dependencies?.forEach(depId => {
        highlightedEdges.add(`${selectedNodeId}-${depId}`);
      });
      
      // Highlight edges from dependents to selected node
      nodes.forEach(node => {
        if (node.dependencies?.includes(selectedNodeId)) {
          highlightedEdges.add(`${node.id}-${selectedNodeId}`);
        }
      });
    }
  }
  
  // Draw all edges first (so they appear behind nodes)
  edges.forEach(edge => {
    const fromNode = nodeMap.get(edge.from);
    const toNode = nodeMap.get(edge.to);
    
    if (fromNode && toNode) {
      const edgeKey = `${edge.from}-${edge.to}`;
      const isHighlighted = highlightedEdges.has(edgeKey);
      drawEdge(ctx, fromNode, toNode, isHighlighted);
    }
  });
  
  // Draw all nodes
  nodes.forEach(node => {
    const isSelected = node.id === selectedNodeId;
    const isHighlighted = selectedNodeId !== null && (
      node.dependencies?.includes(selectedNodeId) ||
      nodes.some(n => n.id === selectedNodeId && n.dependencies?.includes(node.id))
    );
    const isDragging = node.id === draggingNodeId;
    
    drawNode(ctx, node, isHighlighted, isSelected, isDragging);
  });

  // Draw arrows on top of everything (AFTER nodes)
  edges.forEach(edge => {
    const fromNode = nodeMap.get(edge.from);
    const toNode = nodeMap.get(edge.to);
    
    if (fromNode && toNode) {
      const edgeKey = `${edge.from}-${edge.to}`;
      const isHighlighted = highlightedEdges.has(edgeKey);
      drawEdgeArrows(ctx, fromNode, toNode, isHighlighted);
    }
  });
  
  ctx.restore();
  
  // Draw zoom indicator
  ctx.save();
  ctx.fillStyle = '#6B7280';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`Zoom: ${Math.round(zoom * 100)}%`, canvas.width - 10, canvas.height - 10);
  ctx.restore();
};

/**
 * Find node at given canvas coordinates
 */
export const findNodeAtPosition = (nodes, x, y, zoom, offsetX, offsetY) => {
  // Reverse the transformation to get actual coordinates
  const actualX = (x - offsetX) / zoom;
  const actualY = (y - offsetY) / zoom;
  
  return nodes.find(node => {
    return (
      actualX >= node.x - node.width / 2 &&
      actualX <= node.x + node.width / 2 &&
      actualY >= node.y - node.height / 2 &&
      actualY <= node.y + node.height / 2
    );
  });
};
