/**
 * API Service Layer
 * Handles all HTTP requests to the backend API with proper error handling.
 */

import { API_BASE_URL, ENDPOINTS } from '../utils/constants';

/**
 * Base fetch wrapper with error handling
 */
const fetchAPI = async (url, options = {}) => {
  try {
    const response = await fetch(`${API_BASE_URL}${url}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      throw {
        status: response.status,
        message: data?.error || data?.message || 'An error occurred',
        data: data,
      };
    }

    return data;
  } catch (error) {
    if (error.status) {
      throw error; // Re-throw API errors
    }
    // Network or other errors
    throw {
      status: 0,
      message: 'Network error. Please check your connection.',
      data: null,
    };
  }
};

/**
 * Task API Service
 */
export const taskService = {
  /**
   * Get all tasks
   */
  getAllTasks: async () => {
    const response = await fetchAPI(`${ENDPOINTS.TASKS}/`);
    // Extract tasks from paginated response
    return response.results || response;
  },

  /**
   * Get single task by ID
   */
  getTask: async (id) => {
    return fetchAPI(ENDPOINTS.TASK_DETAIL(id) + '/');
  },

  /**
   * Create a new task
   */
  createTask: async (taskData) => {
    return fetchAPI(`${ENDPOINTS.TASKS}/`, {
      method: 'POST',
      body: JSON.stringify(taskData),
    });
  },

  /**
   * Update a task (PATCH for partial updates)
   */
  updateTask: async (id, updates) => {
    return fetchAPI(ENDPOINTS.TASK_DETAIL(id) + '/', {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  },

  /**
   * Delete a task
   */
  deleteTask: async (id) => {
    return fetchAPI(ENDPOINTS.TASK_DETAIL(id) + '/', {
      method: 'DELETE',
    });
  },

  /**
   * Add a dependency to a task
   * Handles circular dependency detection
   */
  addDependency: async (taskId, dependsOnId) => {
    return fetchAPI(ENDPOINTS.TASK_DEPENDENCIES(taskId) + '/', {
      method: 'POST',
      body: JSON.stringify({ depends_on_id: dependsOnId }),
    });
  },

  /**
   * Get all dependencies for a task
   */
  getDependencies: async (taskId) => {
    return fetchAPI(ENDPOINTS.TASK_DEPENDENCIES(taskId) + '/');
  },

  /**
   * Remove a dependency
   */
  removeDependency: async (taskId, depId) => {
    return fetchAPI(ENDPOINTS.REMOVE_DEPENDENCY(taskId, depId) + '/', {
      method: 'DELETE',
    });
  },

  /**
   * Get all tasks that depend on this task
   */
  getDependents: async (taskId) => {
    return fetchAPI(ENDPOINTS.TASK_DEPENDENTS(taskId) + '/');
  },
};
