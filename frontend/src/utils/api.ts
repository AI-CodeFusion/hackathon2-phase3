// utils/api.ts

// Create a wrapper for fetch that automatically includes the auth token
export const authenticatedFetch = async (
  url: string,
  options: RequestInit = {}
): Promise<Response> => {
  // Get the token and user ID from localStorage
  const token = localStorage.getItem('accessToken');
  const userId = localStorage.getItem('userId');

  // If no token or user ID, redirect to auth page
  if (!token || !userId) {
    window.location.href = '/auth';
    throw new Error('Authentication required');
  }

  // Replace 'me' in the URL with the actual user ID
  const actualUrl = url.replace('/users/me/', `/users/${userId}/`);

  // Set up the default options with the auth header
  const config: RequestInit = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  };

  // Make the request
  const response = await fetch(actualUrl, config);

  // If the response is 401 (Unauthorized), redirect to auth page
  if (response.status === 401) {
    window.location.href = '/auth';
  }

  return response;
};

// Create a wrapper for fetch that automatically includes the auth token and handles JSON parsing
export const authenticatedJsonFetch = async (
  url: string,
  options: RequestInit = {}
): Promise<any> => {
  // Get the token and user ID from localStorage
  const token = localStorage.getItem('accessToken');
  const userId = localStorage.getItem('userId');

  // If no token or user ID, redirect to auth page
  if (!token || !userId) {
    window.location.href = '/auth';
    throw new Error('Authentication required');
  }

  // Replace 'me' in the URL with the actual user ID
  const actualUrl = url.replace('/users/me/', `/users/${userId}/`);

  // Set up the default options with the auth header
  const config: RequestInit = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  };

  // Make the request
  const response = await fetch(actualUrl, config);

  // If the response is 401 (Unauthorized), redirect to auth page
  if (response.status === 401) {
    window.location.href = '/auth';
  }

  // Check if the response is OK and has JSON content type before parsing
  if (!response.ok) {
    // Even if not OK, try to parse error response as JSON
    let errorData;
    try {
      errorData = await response.json();
    } catch (e) {
      // If response is not JSON, return a generic error
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    throw new Error(errorData.detail || `HTTP error! Status: ${response.status}`);
  }

  // Verify that the response contains JSON before parsing
  const contentType = response.headers.get('content-type');
  if (!contentType || !contentType.includes('application/json')) {
    // If the response is not JSON, return the raw response
    // This could happen if the backend returns an HTML error page
    const text = await response.text();
    console.error('Expected JSON response but got:', text.substring(0, 200) + '...');
    throw new Error('Server returned non-JSON response');
  }

  return response.json();
};

// Specific API functions for tasks
export const taskApi = {
  // Get all tasks for the authenticated user
  getTasks: async (): Promise<any[]> => {
    return authenticatedJsonFetch('/api/v1/users/me/tasks');
  },

  // Create a new task
  createTask: async (taskData: { title: string; description?: string; is_completed?: boolean; due_date?: string }) => {
    return authenticatedJsonFetch('/api/v1/users/me/tasks', {
      method: 'POST',
      body: JSON.stringify(taskData),
    });
  },

  // Update a task
  updateTask: async (taskId: string, taskData: Partial<{ title: string; description?: string; is_completed?: boolean; due_date?: string }>) => {
    return authenticatedJsonFetch(`/api/v1/users/me/tasks/${taskId}`, {
      method: 'PUT',
      body: JSON.stringify(taskData),
    });
  },

  // Delete a task
  deleteTask: async (taskId: string) => {
    return authenticatedJsonFetch(`/api/v1/users/me/tasks/${taskId}`, {
      method: 'DELETE',
    });
  },
};