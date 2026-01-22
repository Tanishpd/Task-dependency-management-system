/**
 * TASK 6: Delete Confirmation Modal
 * Fulfills requirements:
 * - "Delete task (with confirmation)"
 * - Edge case: "Warn user that other tasks depend on this. Show which tasks will be affected."
 */

import React from 'react';

const DeleteConfirmModal = ({ isOpen, task, dependentTasks, onConfirm, onCancel, loading }) => {
  if (!isOpen) return null;

  const hasDependents = dependentTasks && dependentTasks.length > 0;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          {hasDependents ? 'Cannot Delete Task' : 'Confirm Delete'}
        </h3>

        {hasDependents ? (
          <>
            <div className="mb-4">
              <p className="text-sm text-gray-700 mb-3">
                Task "<span className="font-semibold">{task?.title}</span>" cannot be deleted because 
                the following tasks depend on it:
              </p>
              
              <div className="bg-red-50 border border-red-200 rounded-md p-3 max-h-40 overflow-y-auto">
                <ul className="space-y-2">
                  {dependentTasks.map(dep => (
                    <li key={dep.id} className="text-sm text-gray-800">
                      <span className="font-medium">#{dep.id}</span>: {dep.title}
                    </li>
                  ))}
                </ul>
              </div>

              <p className="text-sm text-gray-600 mt-3">
                Remove these dependencies first or delete the dependent tasks before deleting this task.
              </p>
            </div>

            <div className="flex justify-end">
              <button
                onClick={onCancel}
                className="
                  px-4 py-2 bg-gray-200 text-gray-700 rounded-md
                  hover:bg-gray-300 transition-colors
                "
              >
                Close
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="text-sm text-gray-700 mb-6">
              Are you sure you want to delete "<span className="font-semibold">{task?.title}</span>"? 
              This action cannot be undone.
            </p>

            <div className="flex gap-3 justify-end">
              <button
                onClick={onCancel}
                disabled={loading}
                className="
                  px-4 py-2 bg-gray-200 text-gray-700 rounded-md
                  hover:bg-gray-300 transition-colors
                  disabled:bg-gray-100 disabled:cursor-not-allowed
                "
              >
                Cancel
              </button>
              
              <button
                onClick={onConfirm}
                disabled={loading}
                className="
                  px-4 py-2 bg-red-600 text-white rounded-md
                  hover:bg-red-700 transition-colors
                  disabled:bg-gray-400 disabled:cursor-not-allowed
                "
              >
                {loading ? 'Deleting...' : 'Delete Task'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default DeleteConfirmModal;
