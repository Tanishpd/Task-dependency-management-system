/**
 * TASK 4 & TASK 6: Dependency Manager Component
 * Fulfills requirements:
 * - "Add dependency to a task (select from existing tasks)"
 * - "Show which tasks are blocking which (dependency info)"
 * - TASK 6: "Show warning if adding dependency would create a cycle (call backend API)"
 * - TASK 6: "Disable 'Add Dependency' button while checking for cycles"
 */

import React, { useState } from 'react';
import LoadingSpinner from './LoadingSpinner';

const DependencyManager = ({ task, allTasks, onAddDependency, onRemoveDependency }) => {
  const [selectedDependencyId, setSelectedDependencyId] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [cyclePath, setCyclePath] = useState(null);

  // Get tasks that can be added as dependencies (exclude self and existing dependencies)
  const availableTasks = allTasks.filter(t => 
    t.id !== task.id && 
    !(task.dependencies || []).includes(t.id)
  );

  // Get current dependency tasks
  const currentDependencies = allTasks.filter(t => 
    (task.dependencies || []).includes(t.id)
  );

  // Get tasks that depend on this task
  const dependentTasks = allTasks.filter(t => 
    (t.dependencies || []).includes(task.id)
  );

  const handleAddDependency = async () => {
    if (!selectedDependencyId) {
      alert('Please select a task to add as dependency');
      return;
    }

    // Disable button while checking (TASK 6 requirement)
    setIsAdding(true);
    setShowError(false);
    setErrorMessage('');
    setCyclePath(null);

    const result = await onAddDependency(task.id, parseInt(selectedDependencyId));

    setIsAdding(false);

    if (result.success) {
      // Success - reset form
      setSelectedDependencyId('');
    } else {
      // Error - show warning (TASK 6 requirement)
      setShowError(true);
      setErrorMessage(result.error);
      setCyclePath(result.cyclePath);
    }
  };

  const handleRemoveDependency = async (depId) => {
    await onRemoveDependency(task.id, depId);
  };

  return (
    <div className="space-y-4">
      {/* Add Dependency Section */}
      <div className="bg-gray-50 p-4 rounded-md border border-gray-200">
        <h4 className="text-sm font-semibold text-gray-700 mb-3">Add Dependency</h4>
        
        {availableTasks.length === 0 ? (
          <p className="text-sm text-gray-500">No tasks available to add as dependency</p>
        ) : (
          <div className="flex gap-2">
            <select
              value={selectedDependencyId}
              onChange={(e) => setSelectedDependencyId(e.target.value)}
              disabled={isAdding}
              className="
                flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                disabled:bg-gray-100 disabled:cursor-not-allowed
              "
            >
              <option value="">Select a task...</option>
              {availableTasks.map(t => (
                <option key={t.id} value={t.id}>
                  #{t.id}: {t.title}
                </option>
              ))}
            </select>

            {/* TASK 6: Disable button while checking for cycles */}
            <button
              onClick={handleAddDependency}
              disabled={!selectedDependencyId || isAdding}
              className="
                px-4 py-2 bg-blue-600 text-white rounded-md text-sm
                hover:bg-blue-700 transition-colors
                disabled:bg-gray-400 disabled:cursor-not-allowed
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
              "
            >
              {isAdding ? 'Checking...' : 'Add'}
            </button>
          </div>
        )}

        {/* TASK 6: Show warning if circular dependency detected */}
        {showError && (
          <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-800 font-medium mb-1">
              ⚠️ {errorMessage}
            </p>
            {cyclePath && (
              <p className="text-xs text-red-700">
                Cycle path: {cyclePath.map(id => {
                  const t = allTasks.find(task => task.id === id);
                  return t ? `${t.title} (#${id})` : `#${id}`;
                }).join(' → ')}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Current Dependencies */}
      <div className="bg-blue-50 p-4 rounded-md border border-blue-200">
        <h4 className="text-sm font-semibold text-blue-900 mb-3 flex items-center gap-2">
          <span>🔗</span> Dependencies ({currentDependencies.length})
        </h4>
        {currentDependencies.length === 0 ? (
          <p className="text-sm text-blue-700">No dependencies</p>
        ) : (
          <ul className="space-y-2">
            {currentDependencies.map(dep => (
              <li 
                key={dep.id} 
                className="flex items-center justify-between p-3 bg-white border-2 border-blue-300 rounded-lg text-sm hover:shadow-md transition-shadow"
              >
                <div className="flex-1">
                  <span className="font-bold text-blue-700">#{dep.id}</span>
                  <span className="ml-2 text-gray-700">{dep.title}</span>
                </div>
                <button
                  onClick={() => handleRemoveDependency(dep.id)}
                  className="
                    text-red-600 hover:text-white hover:bg-red-600 text-xs font-semibold
                    px-3 py-1 rounded transition-all
                  "
                >
                  ✕ Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Tasks that depend on this task (blocking info) */}
      <div className="bg-yellow-50 p-4 rounded-md border border-yellow-200">
        <h4 className="text-sm font-semibold text-yellow-900 mb-3 flex items-center gap-2">
          <span>⚠️</span> Tasks Blocked By This Task ({dependentTasks.length})
        </h4>
        {dependentTasks.length === 0 ? (
          <p className="text-sm text-yellow-700">No tasks depend on this</p>
        ) : (
          <ul className="space-y-2">
            {dependentTasks.map(dep => (
              <li 
                key={dep.id} 
                className="p-3 bg-white border-2 border-yellow-300 rounded-lg text-sm font-medium"
              >
                <span className="font-bold text-yellow-700">#{dep.id}</span>
                <span className="ml-2 text-gray-700">{dep.title}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default DependencyManager;
