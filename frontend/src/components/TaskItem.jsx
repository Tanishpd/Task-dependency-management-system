/**
 * TASK 4: Task Item Component
 * Individual task card with status, actions, and dependency management
 * Fulfills requirements:
 * - Display task with status (color coded)
 * - Update task status dropdown
 * - Delete task (with confirmation)
 * - Show dependency info
 */

import React, { useState } from 'react';
import StatusBadge from './StatusBadge';
import DependencyManager from './DependencyManager';
import DeleteConfirmModal from './DeleteConfirmModal';
import CascadeConfirmModal from './CascadeConfirmModal';
import { TASK_STATUSES, STATUS_LABELS } from '../utils/constants';
import { formatDate, formatCompletionTime, findAutoUpdateableTasks } from '../utils/helpers';

const TaskItem = ({ 
  task, 
  allTasks, 
  onUpdateStatus, 
  onDelete, 
  onAddDependency, 
  onRemoveDependency 
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [showCascadeModal, setShowCascadeModal] = useState(false);
  const [pendingStatus, setPendingStatus] = useState(null);
  const [autoUpdateableTasks, setAutoUpdateableTasks] = useState([]);

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;
    
    // If marking as completed, check for auto-updateable tasks
    if (newStatus === 'completed') {
      const updateable = findAutoUpdateableTasks(task.id, allTasks);
      if (updateable.length > 0) {
        // Show cascade modal
        const tasksToShow = allTasks.filter(t => updateable.includes(t.id));
        setAutoUpdateableTasks(tasksToShow);
        setPendingStatus(newStatus);
        setShowCascadeModal(true);
        return;
      }
    }
    
    // Otherwise, update directly
    setIsUpdating(true);
    await onUpdateStatus(task.id, { status: newStatus });
    setIsUpdating(false);
  };

  const handleCascadeConfirmOnly = async () => {
    // Update only this task
    setShowCascadeModal(false);
    setIsUpdating(true);
    await onUpdateStatus(task.id, { status: pendingStatus });
    setIsUpdating(false);
    setPendingStatus(null);
  };

  const handleCascadeConfirmAuto = async () => {
    // Update this task and all auto-updateable dependents
    setIsUpdating(true);
    
    // Update main task
    await onUpdateStatus(task.id, { status: pendingStatus });
    
    // Update all auto-updateable tasks to in_progress
    for (const dependentTask of autoUpdateableTasks) {
      await onUpdateStatus(dependentTask.id, { status: 'in_progress' });
    }
    
    setShowCascadeModal(false);
    setIsUpdating(false);
    setPendingStatus(null);
    setAutoUpdateableTasks([]);
  };

  const handleDeleteClick = () => {
    setShowDeleteModal(true);
    setDeleteError(null);
  };

  const handleDeleteConfirm = async () => {
    const result = await onDelete(task.id);
    
    if (!result.success) {
      // Show error with dependent tasks
      setDeleteError({
        message: result.error,
        dependentTasks: result.data?.dependent_tasks || []
      });
    } else {
      setShowDeleteModal(false);
    }
  };

  return (
    <>
      <div className="bg-white border border-indigo-100 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
        {/* Task Header */}
        <div className="p-5">
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-1">
                <span className="text-xs font-medium text-gray-500">#{task.id}</span>
                <StatusBadge status={task.status} />
                {/* Priority indicator with label */}
                <div className="flex items-center gap-2 px-2.5 py-1 bg-gradient-to-r rounded-full text-xs font-semibold"
                  style={{
                    background: task.priority === 1 ? 'linear-gradient(135deg, #ef4444, #dc2626)' :
                               task.priority === 2 ? 'linear-gradient(135deg, #f97316, #ea580c)' :
                               task.priority === 3 ? 'linear-gradient(135deg, #eab308, #ca8a04)' :
                               task.priority === 4 ? 'linear-gradient(135deg, #3b82f6, #2563eb)' :
                               'linear-gradient(135deg, #9ca3af, #6b7280)',
                    color: 'white'
                  }}>
                  {task.priority === 1 ? '🔴 Critical' :
                   task.priority === 2 ? '🟠 High' :
                   task.priority === 3 ? '🟡 Medium' :
                   task.priority === 4 ? '🔵 Low' :
                   '⚪ Minimal'}
                </div>
              </div>
              <h3 className="text-lg font-semibold text-gray-900">{task.title}</h3>
              {task.description && (
                <p className="text-sm text-gray-600 mt-1">{task.description}</p>
              )}
            </div>
          </div>

          {/* Status Update Dropdown */}
          <div className="flex items-center gap-4 mb-3">
            <div className="flex-1">
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Update Status
              </label>
              <select
                value={task.status}
                onChange={handleStatusChange}
                disabled={isUpdating}
                className="
                  w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md
                  focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                  disabled:bg-gray-100 disabled:cursor-not-allowed
                "
              >
                {Object.entries(STATUS_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="
                  px-3 py-1.5 text-sm text-blue-600 border border-blue-600 rounded-md
                  hover:bg-blue-50 transition-colors
                "
              >
                {isExpanded ? 'Hide' : 'Manage'} Dependencies
              </button>
              
              <button
                onClick={handleDeleteClick}
                className="
                  px-3 py-1.5 text-sm text-red-600 border border-red-600 rounded-md
                  hover:bg-red-50 transition-colors
                "
              >
                Delete
              </button>
            </div>
          </div>

          {/* Dependency Info Summary */}
          <div className="flex gap-4 text-xs text-gray-600">
            <span>Dependencies: {(task.dependencies || []).length}</span>
            <span>Blocked by: {(task.dependents || []).length} tasks</span>
            {task.estimatedCompletion && (
              <span className="ml-auto flex items-center gap-1">
                <span className="text-blue-600 font-semibold">⏱️ Completion:</span>
                <span className={task.estimatedCompletion.criticalPath ? 'font-bold text-red-600' : ''}>
                  {formatCompletionTime(task.estimatedCompletion.estimatedDays)}
                </span>
                {task.estimatedCompletion.criticalPath && (
                  <span className="text-red-600 font-semibold" title="On critical path">●</span>
                )}
              </span>
            )}
            <span>{formatDate(task.created_at)}</span>
          </div>
        </div>

        {/* Expanded Dependency Manager */}
        {isExpanded && (
          <div className="border-t border-gray-200 p-4 bg-gray-50">
            <DependencyManager
              task={task}
              allTasks={allTasks}
              onAddDependency={onAddDependency}
              onRemoveDependency={onRemoveDependency}
            />
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={showDeleteModal}
        task={task}
        dependentTasks={deleteError?.dependentTasks}
        onConfirm={handleDeleteConfirm}
        onCancel={() => {
          setShowDeleteModal(false);
          setDeleteError(null);
        }}
        loading={false}
      />

      {/* Cascade Confirmation Modal */}
      <CascadeConfirmModal
        isOpen={showCascadeModal}
        taskTitle={task.title}
        dependentTasks={autoUpdateableTasks}
        onConfirmOnly={handleCascadeConfirmOnly}
        onConfirmCascade={handleCascadeConfirmAuto}
        onCancel={() => {
          setShowCascadeModal(false);
          setPendingStatus(null);
          setAutoUpdateableTasks([]);
        }}
        isLoading={isUpdating}
      />
    </>
  );
};

export default TaskItem;
