/**
 * Custom hook for transforming task data into graph format
 * Used by the dependency graph visualization component
 */

import { useMemo } from 'react';

export const useGraphData = (tasks) => {
  /**
   * Transform tasks array into graph nodes and edges
   * Returns: { nodes: [], edges: [] }
   * 
   * Nodes: Array of task objects with position info
   * Edges: Array of {from: taskId, to: dependsOnId} objects
   */
  const graphData = useMemo(() => {
    if (!tasks || tasks.length === 0) {
      return { nodes: [], edges: [] };
    }

    // Create nodes from tasks
    const nodes = tasks.map(task => ({
      id: task.id,
      title: task.title,
      status: task.status,
      dependencies: task.dependencies || [],
      dependents: task.dependents || [],
    }));

    // Create edges from dependencies
    const edges = [];
    tasks.forEach(task => {
      if (task.dependencies && task.dependencies.length > 0) {
        task.dependencies.forEach(depId => {
          edges.push({
            from: task.id,
            to: depId,
          });
        });
      }
    });

    return { nodes, edges };
  }, [tasks]);

  return graphData;
};
