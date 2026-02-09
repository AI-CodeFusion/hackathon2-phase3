// hooks/use-tasks.ts
import { useState, useEffect } from 'react';
import apiClient from '@/lib/api';

// Define the Task type
export interface Task {
  id: string;
  userId: string;
  title: string;
  description?: string;
  dueDate?: string; // ISO string format
  isCompleted: boolean;
  createdAt: string; // ISO string format
  updatedAt: string; // ISO string format
}

// Define the hook return type
interface UseTasksReturn {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  fetchTasks: () => Promise<void>;
  createTask: (taskData: Omit<Task, 'id' | 'userId' | 'isCompleted' | 'createdAt' | 'updatedAt'>) => Promise<Task | null>;
  updateTask: (id: string, taskData: Partial<Task>) => Promise<Task | null>;
  deleteTask: (id: string) => Promise<boolean>;
  toggleTaskCompletion: (id: string) => Promise<Task | null>;
}

// Helper function to get user ID from localStorage
const getUserId = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('userId');
  }
  return null;
};

export const useTasks = (): UseTasksReturn => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch all tasks for the authenticated user
  const fetchTasks = async () => {
    setLoading(true);
    setError(null);

    try {
      const userId = getUserId();
      if (!userId) {
        throw new Error('User not authenticated');
      }

      const data = await apiClient.get<Task[]>(`/users/${userId}/tasks`);
      setTasks(data);
    } catch (err) {
      setError('Failed to fetch tasks');
      console.error('Error fetching tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  // Create a new task
  const createTask = async (taskData: Omit<Task, 'id' | 'userId' | 'isCompleted' | 'createdAt' | 'updatedAt'>): Promise<Task | null> => {
    setLoading(true);
    setError(null);

    try {
      const userId = getUserId();
      if (!userId) {
        throw new Error('User not authenticated');
      }

      const newTask = await apiClient.post<Task>(`/users/${userId}/tasks`, taskData);
      setTasks(prev => [...prev, newTask]);
      return newTask;
    } catch (err) {
      setError('Failed to create task');
      console.error('Error creating task:', err);
      return null;
    } finally {
      setLoading(false);
    }
  };

  // Update an existing task
  const updateTask = async (id: string, taskData: Partial<Task>): Promise<Task | null> => {
    setLoading(true);
    setError(null);

    try {
      const userId = getUserId();
      if (!userId) {
        throw new Error('User not authenticated');
      }

      const updatedTask = await apiClient.put<Task>(`/users/${userId}/tasks/${id}`, taskData);
      setTasks(prev => prev.map(task => task.id === id ? updatedTask : task));
      return updatedTask;
    } catch (err) {
      setError('Failed to update task');
      console.error('Error updating task:', err);
      return null;
    } finally {
      setLoading(false);
    }
  };

  // Delete a task
  const deleteTask = async (id: string): Promise<boolean> => {
    setLoading(true);
    setError(null);

    try {
      const userId = getUserId();
      if (!userId) {
        throw new Error('User not authenticated');
      }

      await apiClient.delete(`/users/${userId}/tasks/${id}`);
      setTasks(prev => prev.filter(task => task.id !== id));
      return true;
    } catch (err) {
      setError('Failed to delete task');
      console.error('Error deleting task:', err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Toggle task completion status
  const toggleTaskCompletion = async (id: string): Promise<Task | null> => {
    setLoading(true);
    setError(null);

    try {
      const userId = getUserId();
      if (!userId) {
        throw new Error('User not authenticated');
      }

      // Note: Backend doesn't seem to have a toggle-complete endpoint, so we'll update the task directly
      const taskToUpdate = tasks.find(task => task.id === id);
      if (!taskToUpdate) {
        throw new Error('Task not found');
      }

      const updatedTask = await apiClient.put<Task>(
        `/users/${userId}/tasks/${id}`,
        { isCompleted: !taskToUpdate.isCompleted }
      );

      setTasks(prev => prev.map(task =>
        task.id === id ? updatedTask : task
      ));
      return updatedTask;
    } catch (err) {
      setError('Failed to toggle task completion');
      console.error('Error toggling task completion:', err);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    tasks,
    loading,
    error,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    toggleTaskCompletion,
  };
};