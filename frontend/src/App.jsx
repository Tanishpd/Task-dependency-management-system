/**
 * Main App Component
 * Integrates all components and manages global state
 */

import React, { useState, useMemo } from 'react';
import { useTasks } from './hooks/useTasks';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import TaskFilter from './components/TaskFilter';
import DependencyGraph from './graph/DependencyGraph';
import LoadingSpinner from './components/LoadingSpinner';
import { calculateCompletionTimes } from './utils/helpers';

function App() {
  const {
    tasks,
    loading,
    error,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    addDependency,
    removeDependency,
  } = useTasks();

  const [showSuccessMessage, setShowSuccessMessage] = useState(null);
  const [showErrorMessage, setShowErrorMessage] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Filter tasks based on search term and status
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [tasks, searchTerm, statusFilter]);

  // Calculate completion times for all tasks
  const completionTimes = useMemo(() => {
    return calculateCompletionTimes(tasks);
  }, [tasks]);

  // Enrich tasks with completion time data
  const tasksWithCompletion = useMemo(() => {
    return tasks.map(task => ({
      ...task,
      estimatedCompletion: completionTimes[task.id]
    }));
  }, [tasks, completionTimes]);

  // Show success/error messages (TASK 6 requirement)
  const showMessage = (message, type = 'success') => {
    if (type === 'success') {
      setShowSuccessMessage(message);
      setTimeout(() => setShowSuccessMessage(null), 3000);
    } else {
      setShowErrorMessage(message);
      setTimeout(() => setShowErrorMessage(null), 5000);
    }
  };

  // Wrapped handlers with success/error messages
  const handleCreateTask = async (taskData) => {
    const result = await createTask(taskData);
    if (result.success) {
      showMessage('Task created successfully!');
    } else {
      showMessage(result.error, 'error');
    }
    return result;
  };

  const handleUpdateTask = async (taskId, updates) => {
    const result = await updateTask(taskId, updates);
    if (result.success) {
      showMessage('Task updated successfully!');
    } else {
      showMessage(result.error, 'error');
    }
    return result;
  };

  const handleDeleteTask = async (taskId) => {
    const result = await deleteTask(taskId);
    if (result.success) {
      showMessage('Task deleted successfully!');
    }
    // Don't show error globally - let TaskItem modal handle it
    return result;
  };

  const handleAddDependency = async (taskId, dependsOnId) => {
    const result = await addDependency(taskId, dependsOnId);
    if (result.success) {
      showMessage('Dependency added successfully!');
    }
    // Don't show error message here, let DependencyManager handle it
    return result;
  };

  const handleRemoveDependency = async (taskId, depId) => {
    const result = await removeDependency(taskId, depId);
    if (result.success) {
      showMessage('Dependency removed successfully!');
    } else {
      showMessage(result.error, 'error');
    }
    return result;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-8 text-center">
          <h1 className="text-4xl font-bold text-white drop-shadow-md">
            Task Dependency Management System
          </h1>
          <p className="text-blue-100 mt-2 text-base">
            Manage tasks with dependencies, detect circular dependencies, and visualize relationships
          </p>
          <p className="text-blue-200 mt-1 text-sm">
            Demo by Tanish P D
          </p>
        </div>
      </header>

      {/* Success/Error Messages (TASK 6 requirement) */}
      {/* Moved to main content area for better layout */}

      {/* Main Content - 50/50 Split */}
      <main className="grid grid-cols-1 lg:grid-cols-2 gap-8 px-6 py-8 min-h-screen">
        
        {/* LEFT SIDE - Task Management */}
        <div className="flex flex-col gap-6">
          
          {/* Add New Task Button */}
          <div>
            <TaskForm onSubmit={handleCreateTask} loading={loading} />
          </div>

          {/* Success/Error Messages */}
          {showSuccessMessage && (
            <div className="animate-fade-in">
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300 rounded-xl p-4 shadow-lg">
                <p className="text-sm text-green-800 font-semibold flex items-center gap-2">
                  <span className="text-lg">✓</span> {showSuccessMessage}
                </p>
              </div>
            </div>
          )}

          {showErrorMessage && (
            <div className="animate-fade-in">
              <div className="bg-gradient-to-r from-red-50 to-pink-50 border-2 border-red-300 rounded-xl p-4 shadow-lg">
                <p className="text-sm text-red-800 font-semibold flex items-center gap-2">
                  <span className="text-lg">✗</span> {showErrorMessage}
                </p>
              </div>
            </div>
          )}

          {/* Search and Filter */}
          <div>
            <TaskFilter
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
            />
          </div>

          {/* Task List */}
          <div className="flex-1 overflow-y-auto">
            <TaskList
              tasks={filteredTasks.map(t => ({
                ...t,
                estimatedCompletion: completionTimes[t.id]
              }))}
              loading={loading}
              error={error}
              onUpdateStatus={handleUpdateTask}
              onDelete={handleDeleteTask}
              onAddDependency={handleAddDependency}
              onRemoveDependency={handleRemoveDependency}
            />
          </div>
        </div>

        {/* RIGHT SIDE - Dependency Graph */}
        <div className="flex flex-col">
          <div className="sticky top-8">
            <DependencyGraph tasks={tasks} />
          </div>
        </div>

      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-6 text-center text-sm text-gray-600">
          <p>Built with React 18, Django 4, and MySQL 8</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
