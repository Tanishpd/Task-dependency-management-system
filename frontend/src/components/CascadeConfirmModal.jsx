/**
 * Cascade Confirmation Modal
 * Allows user to choose between manual update or auto-cascading to dependent tasks
 */

import React from 'react';

const CascadeConfirmModal = ({
  isOpen,
  taskTitle,
  dependentTasks,
  onConfirmOnly,
  onConfirmCascade,
  onCancel,
  isLoading
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
        {/* Header */}
        <div className="mb-4">
          <h3 className="text-xl font-bold text-gray-900">
            Update Task Status
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            "{taskTitle}" has dependent tasks
          </p>
        </div>

        {/* Body */}
        <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-gray-700 mb-3">
            <strong>{dependentTasks.length}</strong> task{dependentTasks.length !== 1 ? 's' : ''} can be auto-updated:
          </p>
          <ul className="space-y-2">
            {dependentTasks.map(task => (
              <li key={task.id} className="text-sm text-gray-600 flex items-start gap-2">
                <span className="text-blue-600 font-bold">•</span>
                <div>
                  <p className="font-medium text-gray-900">#{task.id} - {task.title}</p>
                  <p className="text-xs text-gray-500">
                    (will update to: <span className="text-green-600 font-semibold">in_progress</span>)
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Info Message */}
        <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <p className="text-xs text-yellow-800">
            <strong>💡 Tip:</strong> Auto-cascade updates all eligible dependent tasks. You can also skip this and update tasks manually.
          </p>
        </div>

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            disabled={isLoading}
            className="
              flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200
              rounded-md hover:bg-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed
            "
          >
            Cancel
          </button>

          <button
            onClick={onConfirmOnly}
            disabled={isLoading}
            className="
              flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300
              rounded-md hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed
            "
          >
            Just This Task
          </button>

          <button
            onClick={onConfirmCascade}
            disabled={isLoading}
            className="
              flex-1 px-4 py-2 text-sm font-medium text-white bg-green-600
              rounded-md hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed
            "
          >
            {isLoading ? 'Updating...' : 'Auto-Cascade'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CascadeConfirmModal;
