/**
 * Custom hook for managing tasks state
 * Implements custom state management without Redux/Zustand as per requirement
 */

import { useState, useEffect, useCallback } from 'react';
import { taskService } from '../api/taskService';

export const useTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Fetch all tasks from API
   */
  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await taskService.getAllTasks();
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Create a new task
   */
  const createTask = useCallback(async (taskData) => {
    setLoading(true);
    setError(null);
    try {
      const newTask = await taskService.createTask(taskData);
      setTasks(prev => [newTask, ...prev]);
      return { success: true, task: newTask };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Update a task
   */
  const updateTask = useCallback(async (taskId, updates) => {
    setLoading(true);
    setError(null);
    try {
      const updatedTask = await taskService.updateTask(taskId, updates);
      setTasks(prev => prev.map(task => 
        task.id === taskId ? updatedTask : task
      ));
      return { success: true, task: updatedTask };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Delete a task
   */
  const deleteTask = useCallback(async (taskId) => {
    setLoading(true);
    // Don't set global error - let component handle it
    try {
      await taskService.deleteTask(taskId);
      setTasks(prev => prev.filter(task => task.id !== taskId));
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message, data: err.data };
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Add a dependency to a task
   * Handles circular dependency detection
   */
  const addDependency = useCallback(async (taskId, dependsOnId) => {
    setLoading(true);
    // Don't set global error for circular dependencies - let component handle it
    try {
      const response = await taskService.addDependency(taskId, dependsOnId);
      // Update the task in state with new dependency info
      setTasks(prev => prev.map(task => 
        task.id === taskId ? response.task : task
      ));
      return { success: true, data: response };
    } catch (err) {
      // Don't set global error for expected validation errors
      return { 
        success: false, 
        error: err.message,
        cyclePath: err.data?.path  // Circular dependency path
      };
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Remove a dependency from a task
   */
  const removeDependency = useCallback(async (taskId, depId) => {
    setLoading(true);
    // Don't set global error - let component handle it
    try {
      const response = await taskService.removeDependency(taskId, depId);
      // Update the task in state
      setTasks(prev => prev.map(task => 
        task.id === taskId ? response.task : task
      ));
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch tasks on mount
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  return {
    tasks,
    loading,
    error,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    addDependency,
    removeDependency,
  };
};
