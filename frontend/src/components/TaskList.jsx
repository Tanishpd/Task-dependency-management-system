/**
 * TASK 4: Task List Component
 * Displays list of all tasks with their status (color coded)
 * Fulfills requirements:
 * - Display list of all tasks with their status (use color coding)
 * - Show success/error messages for all actions
 * - Empty state handling
 */

import React from 'react';
import TaskItem from './TaskItem';
import LoadingSpinner from './LoadingSpinner';

const TaskList = ({ 
  tasks, 
  loading, 
  error,
  onUpdateStatus,
  onDelete,
  onAddDependency,
  onRemoveDependency
}) => {
  // Edge Case: Empty state
  if (!loading && tasks.length === 0) {
    return (
      <div className="bg-white border-2 border-dashed border-gray-300 rounded-lg p-12 text-center">
        <svg
          className="mx-auto h-12 w-12 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
          />
        </svg>
        <h3 className="mt-2 text-sm font-medium text-gray-900">No tasks</h3>
        <p className="mt-1 text-sm text-gray-500">
          Get started by creating a new task above.
        </p>
      </div>
    );
  }

  if (loading && tasks.length === 0) {
    return <LoadingSpinner message="Loading tasks..." />;
  }

  // Show error message if any
  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-sm text-red-800">
          <span className="font-semibold">Error:</span> {error}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <span className="text-indigo-600">📋</span> Tasks ({tasks.length})
        </h2>
        
        {/* Status legend */}
        <div className="flex items-center gap-4 text-xs">
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-gray-400"></span> Pending
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-blue-500"></span> In Progress
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-green-500"></span> Completed
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-red-500"></span> Blocked
          </span>
        </div>
      </div>

      {/* Task items */}
      {tasks.map(task => (
        <TaskItem
          key={task.id}
          task={task}
          allTasks={tasks}
          onUpdateStatus={onUpdateStatus}
          onDelete={onDelete}
          onAddDependency={onAddDependency}
          onRemoveDependency={onRemoveDependency}
        />
      ))}
    </div>
  );
};

export default TaskList;
