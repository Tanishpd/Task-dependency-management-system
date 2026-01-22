/**
 * Force-Directed Graph Layout Algorithm
 * Physics-based simulation for optimal node positioning
 * 
 * Uses:
 * - Spring forces between connected nodes (attraction)
 * - Coulomb repulsion between all nodes (repulsion)
 * - Damping for convergence
 */

/**
 * Calculate distance between two points
 */
const distance = (x1, y1, x2, y2) => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  return Math.sqrt(dx * dx + dy * dy);
};

/**
 * Force-directed layout using iterative physics simulation
 */
export const calculateForceDirectedLayout = (nodes, width, height, iterations = 100) => {
  if (nodes.length === 0) return [];
  
  // Initialize node positions randomly within canvas
  const positioned = nodes.map(node => ({
    ...node,
    x: Math.random() * (width * 0.8) + width * 0.1,
    y: Math.random() * (height * 0.8) + height * 0.1,
    vx: 0, // velocity x
    vy: 0, // velocity y
    width: 100,
    height: 60
  }));

  // Physics parameters
  const params = {
    springLength: 250,      // Ideal distance between connected nodes (increased from 150)
    springStrength: 0.08,   // Spring force coefficient (slightly reduced for stability)
    repulsion: 20000,       // Coulomb repulsion coefficient (doubled from 10000)
    damping: 0.85,          // Velocity damping (0-1)
    maxVelocity: 5,         // Maximum velocity per iteration
    centerStrength: 0.015   // Attraction to center (reduced to allow more spread)
  };

  const centerX = width / 2;
  const centerY = height / 2;

  // Run simulation
  for (let iter = 0; iter < iterations; iter++) {
    // Reset forces
    positioned.forEach(node => {
      node.fx = 0;
      node.fy = 0;
    });

    // Apply Coulomb repulsion (all nodes repel each other)
    for (let i = 0; i < positioned.length; i++) {
      for (let j = i + 1; j < positioned.length; j++) {
        const node1 = positioned[i];
        const node2 = positioned[j];
        
        const dx = node2.x - node1.x;
        const dy = node2.y - node1.y;
        const dist = distance(node1.x, node1.y, node2.x, node2.y);
        
        if (dist > 1) {
          const force = params.repulsion / (dist * dist);
          node1.fx -= (force * dx) / dist;
          node1.fy -= (force * dy) / dist;
          node2.fx += (force * dx) / dist;
          node2.fy += (force * dy) / dist;
        }
      }
    }

    // Apply spring forces (connected nodes attract)
    nodes.forEach(node => {
      node.dependencies?.forEach(depId => {
        const targetNode = positioned.find(n => n.id === depId);
        if (targetNode) {
          const dx = targetNode.x - node.x;
          const dy = targetNode.y - node.y;
          const dist = distance(node.x, node.y, targetNode.x, targetNode.y);
          
          if (dist > 0) {
            const force = params.springStrength * (dist - params.springLength);
            const fx = (force * dx) / dist;
            const fy = (force * dy) / dist;
            
            const sourceNode = positioned.find(n => n.id === node.id);
            sourceNode.fx += fx;
            sourceNode.fy += fy;
            targetNode.fx -= fx;
            targetNode.fy -= fy;
          }
        }
      });
    });

    // Apply center attraction (keep graph centered)
    positioned.forEach(node => {
      const dx = centerX - node.x;
      const dy = centerY - node.y;
      node.fx += dx * params.centerStrength;
      node.fy += dy * params.centerStrength;
    });

    // Update velocities and positions
    positioned.forEach(node => {
      // Update velocity with damping
      node.vx = (node.vx + node.fx) * params.damping;
      node.vy = (node.vy + node.fy) * params.damping;
      
      // Limit velocity
      const vMag = Math.sqrt(node.vx * node.vx + node.vy * node.vy);
      if (vMag > params.maxVelocity) {
        node.vx = (node.vx / vMag) * params.maxVelocity;
        node.vy = (node.vy / vMag) * params.maxVelocity;
      }
      
      // Update position
      node.x += node.vx;
      node.y += node.vy;
      
      // Keep nodes within bounds with padding
      const padding = 80;
      node.x = Math.max(padding, Math.min(width - padding, node.x));
      node.y = Math.max(padding, Math.min(height - padding, node.y));
    });
  }

  // Clean up velocity properties before returning
  return positioned.map(node => {
    const { vx, vy, fx, fy, ...rest } = node;
    return rest;
  });
};
