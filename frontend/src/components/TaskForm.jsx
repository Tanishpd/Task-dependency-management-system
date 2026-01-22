/**
 * TASK 4 & TASK 6: Task Form Component
 * Add new task form (title, description)
 * Fulfills requirement: "Add new task form (title, description)"
 */

import React, { useState } from 'react';
import LoadingSpinner from './LoadingSpinner';

const TaskForm = ({ onSubmit, loading }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState(3);
  const [showForm, setShowForm] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!title.trim()) {
      alert('Please enter a task title');
      return;
    }

    const result = await onSubmit({ title, description, priority });
    
    if (result.success) {
      // Reset form on success
      setTitle('');
      setDescription('');
      setPriority(3);
      setShowForm(false);
    }
  };

  if (!showForm) {
    return (
      <div className="mb-6">
        <button
          onClick={() => setShowForm(true)}
          className="
            px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold
            hover:from-blue-700 hover:to-indigo-700 transform hover:scale-105 transition-all duration-200
            focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 shadow-lg hover:shadow-xl
          "
        >
          <span className="text-lg">+</span> Add New Task
        </button>
      </div>
    );
  }

  return (
    <div className="mb-6 p-6 bg-white rounded-xl shadow-lg border border-indigo-100 hover:shadow-xl transition-shadow duration-300">
      <h3 className="text-xl font-bold mb-5 text-gray-800 flex items-center gap-2">
        <span className="text-2xl">✨</span> Create New Task
      </h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title input */}
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
            Task Title <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter task title"
            maxLength={255}
            className="
              w-full px-3 py-2 border border-gray-300 rounded-md
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
            "
            disabled={loading}
            required
          />
        </div>

        {/* Description input */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
            Description (Optional)
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter task description"
            rows={3}
            className="
              w-full px-3 py-2 border border-gray-300 rounded-md
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
            "
            disabled={loading}
          />
        </div>

        {/* Priority input */}
        <div>
          <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-1">
            Priority
          </label>
          <select
            id="priority"
            value={priority}
            onChange={(e) => setPriority(parseInt(e.target.value))}
            className="
              w-full px-3 py-2 border border-gray-300 rounded-md
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
            "
            disabled={loading}
          >
            <option value={1}>1 - Highest</option>
            <option value={2}>2 - High</option>
            <option value={3}>3 - Medium</option>
            <option value={4}>4 - Low</option>
            <option value={5}>5 - Lowest</option>
          </select>
        </div>

        {/* Action buttons */}
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="
              px-4 py-2 bg-blue-600 text-white rounded-md
              hover:bg-blue-700 transition-colors
              disabled:bg-gray-400 disabled:cursor-not-allowed
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
            "
          >
            {loading ? 'Creating...' : 'Create Task'}
          </button>
          
          <button
            type="button"
            onClick={() => {
              setShowForm(false);
              setTitle('');
              setDescription('');
              setPriority(3);
            }}
            disabled={loading}
            className="
              px-4 py-2 bg-gray-200 text-gray-700 rounded-md
              hover:bg-gray-300 transition-colors
              disabled:bg-gray-100 disabled:cursor-not-allowed
            "
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default TaskForm;
