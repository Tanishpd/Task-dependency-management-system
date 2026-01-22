/**
 * Helper utility functions
 */

/**
 * Format date to readable string
 */
export const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * Truncate text to specified length
 */
export const truncateText = (text, maxLength = 50) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

/**
 * Check if object is empty
 */
export const isEmpty = (obj) => {
  return Object.keys(obj).length === 0;
};

/**
 * Calculate estimated completion times based on task dependencies and durations
 * Returns a map of taskId -> { estimatedDays: number, criticalPath: boolean }
 * 
 * Algorithm:
 * 1. Uses Critical Path Method (CPM) to determine task scheduling
 * 2. Calculates earliest completion time for each task
 * 3. Identifies tasks on the critical path (longest dependency chain)
 * 
 * @param {Array} tasks - Array of task objects with id, duration (optional), dependencies
 * @returns {Object} Map of taskId -> { estimatedDays: number, criticalPath: boolean }
 */
export const calculateCompletionTimes = (tasks) => {
  if (!tasks || tasks.length === 0) return {};

  const resultMap = {};
  const durations = {}; // Default 1 day per task if not specified

  // Initialize durations (default to 1 day each)
  tasks.forEach(task => {
    durations[task.id] = task.duration || 1;
    resultMap[task.id] = { estimatedDays: 0, criticalPath: false };
  });

  // Create dependency map for quick lookup
  const dependencyMap = {};
  tasks.forEach(task => {
    dependencyMap[task.id] = task.dependencies || [];
  });

  // Calculate earliest completion time for each task using topological sort
  const visited = new Set();
  const completionTimes = {};

  const calculateEarliest = (taskId) => {
    if (visited.has(taskId)) {
      return completionTimes[taskId];
    }

    visited.add(taskId);
    const dependencies = dependencyMap[taskId] || [];

    // Base case: no dependencies
    if (dependencies.length === 0) {
      completionTimes[taskId] = durations[taskId];
      return completionTimes[taskId];
    }

    // Recursive case: max of dependencies + own duration
    let maxDependencyTime = 0;
    dependencies.forEach(depId => {
      const depTime = calculateEarliest(depId);
      maxDependencyTime = Math.max(maxDependencyTime, depTime);
    });

    completionTimes[taskId] = maxDependencyTime + durations[taskId];
    return completionTimes[taskId];
  };

  // Calculate all completion times
  tasks.forEach(task => {
    calculateEarliest(task.id);
  });

  // Find critical path (longest overall path)
  const maxCompletion = Math.max(...Object.values(completionTimes));

  // Trace back critical path using backward pass
  const criticalTasks = new Set();

  const backwardPass = (taskId, targetTime) => {
    const duration = durations[taskId];
    const startTime = targetTime - duration;

    // Check if this task is on critical path
    const dependencies = dependencyMap[taskId] || [];
    
    if (dependencies.length === 0) {
      // Base case: root task
      if (startTime === 0 && targetTime === completionTimes[taskId]) {
        criticalTasks.add(taskId);
      }
    } else {
      // Check if any dependency ends exactly when this task starts
      let isCritical = false;
      dependencies.forEach(depId => {
        if (completionTimes[depId] === startTime) {
          isCritical = true;
          backwardPass(depId, startTime);
        }
      });

      if (isCritical) {
        criticalTasks.add(taskId);
      }
    }
  };

  // Find tasks that complete at max time and trace back
  tasks.forEach(task => {
    if (completionTimes[task.id] === maxCompletion) {
      backwardPass(task.id, maxCompletion);
    }
  });

  // Build result map
  tasks.forEach(task => {
    resultMap[task.id] = {
      estimatedDays: completionTimes[task.id],
      criticalPath: criticalTasks.has(task.id),
      completionTime: completionTimes[task.id] // Absolute completion time
    };
  });

  return resultMap;
};

/**
 * Format completion time nicely
 * @param {number} days - Number of days
 * @returns {string} Formatted string (e.g., "5 days", "1 day")
 */
export const formatCompletionTime = (days) => {
  if (!days) return '0 days';
  return days === 1 ? '1 day' : `${Math.ceil(days)} days`;
};

/**
 * Find dependent tasks that can be auto-updated when a task is marked complete
 * A task can be auto-updated if ALL its dependencies are completed
 * 
 * @param {number} completedTaskId - The task being marked as complete
 * @param {Array} tasks - All tasks
 * @returns {Array} Array of task ids that can be auto-updated
 */
export const findAutoUpdateableTasks = (completedTaskId, tasks) => {
  const taskMap = {};
  tasks.forEach(t => {
    taskMap[t.id] = t;
  });

  const autoUpdateable = [];
  
  tasks.forEach(task => {
    // Skip if task is already completed
    if (task.status === 'completed') return;
    
    // Check if this task depends on the completed task
    if (!task.dependencies || !task.dependencies.includes(completedTaskId)) return;
    
    // Check if ALL other dependencies of this task are already completed
    const allDepsCompleted = task.dependencies.every(depId => {
      const depTask = taskMap[depId];
      return depTask && (depTask.status === 'completed' || depId === completedTaskId);
    });
    
    if (allDepsCompleted) {
      autoUpdateable.push(task.id);
    }
  });
  
  return autoUpdateable;
};
