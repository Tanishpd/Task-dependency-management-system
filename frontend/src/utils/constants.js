/**
 * Constants and configuration values for the application.
 */

// API Base URL
export const API_BASE_URL = 'http://localhost:8000/api';

// Task status options
export const TASK_STATUSES = {
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  BLOCKED: 'blocked',
};

// Status display labels
export const STATUS_LABELS = {
  pending: 'Pending',
  in_progress: 'In Progress',
  completed: 'Completed',
  blocked: 'Blocked',
};

// Status colors (for color coding as per requirement)
export const STATUS_COLORS = {
  pending: {
    bg: 'bg-gray-100',
    text: 'text-gray-800',
    border: 'border-gray-300',
    graph: '#9CA3AF', // Gray for graph nodes
  },
  in_progress: {
    bg: 'bg-blue-100',
    text: 'text-blue-800',
    border: 'border-blue-300',
    graph: '#3B82F6', // Blue for graph nodes
  },
  completed: {
    bg: 'bg-green-100',
    text: 'text-green-800',
    border: 'border-green-300',
    graph: '#10B981', // Green for graph nodes
  },
  blocked: {
    bg: 'bg-red-100',
    text: 'text-red-800',
    border: 'border-red-300',
    graph: '#EF4444', // Red for graph nodes
  },
};

// API Endpoints
export const ENDPOINTS = {
  TASKS: '/tasks',
  TASK_DETAIL: (id) => `/tasks/${id}`,
  TASK_DEPENDENCIES: (id) => `/tasks/${id}/dependencies`,
  TASK_DEPENDENTS: (id) => `/tasks/${id}/dependents`,
  REMOVE_DEPENDENCY: (taskId, depId) => `/tasks/${taskId}/dependencies/remove/${depId}`,
};
