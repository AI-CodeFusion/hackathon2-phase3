'use client';

import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { setCookie, getCookie, deleteCookie } from 'cookies-next';

// Define the shape of our authentication state
interface AuthState {
  user: any | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

// Define possible actions for the reducer
type AuthAction =
  | { type: 'LOGIN_START' }
  | { type: 'LOGIN_SUCCESS'; payload: { user: any; token: string; refreshToken: string } }
  | { type: 'LOGIN_FAILURE'; payload: string }
  | { type: 'REGISTER_START' }
  | { type: 'REGISTER_SUCCESS'; payload: { user: any; token: string; refreshToken: string } }
  | { type: 'REGISTER_FAILURE'; payload: string }
  | { type: 'LOGOUT' }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'TOKEN_REFRESH'; payload: { token: string; refreshToken: string } };

// Initial state
const initialState: AuthState = {
  user: null,
  token: null,
  refreshToken: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

// Create the context
export const AuthContext = createContext<{
  state: AuthState;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
  clearError: () => void;
} | undefined>(undefined);

// Reducer function
const authReducer = (state: AuthState, action: AuthAction): AuthState => {
  switch (action.type) {
    case 'LOGIN_START':
    case 'REGISTER_START':
      return {
        ...state,
        isLoading: true,
        error: null,
      };
    case 'LOGIN_SUCCESS':
    case 'REGISTER_SUCCESS':
      // Store tokens in localStorage
      localStorage.setItem('accessToken', action.payload.token);
      localStorage.setItem('refreshToken', action.payload.refreshToken);
      localStorage.setItem('userId', action.payload.user.id);

      // Store tokens in cookies so middleware can access them
      setCookie('accessToken', action.payload.token, { path: '/', sameSite: true });
      setCookie('refreshToken', action.payload.refreshToken, { path: '/', sameSite: true });
      setCookie('userId', action.payload.user.id, { path: '/', sameSite: true });

      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        refreshToken: action.payload.refreshToken,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };
    case 'LOGIN_FAILURE':
    case 'REGISTER_FAILURE':
      return {
        ...state,
        isLoading: false,
        error: action.payload,
      };
    case 'LOGOUT':
      // Remove tokens from localStorage
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('userId');

      // Remove tokens from cookies as well
      deleteCookie('accessToken', { path: '/' });
      deleteCookie('refreshToken', { path: '/' });
      deleteCookie('userId', { path: '/' });

      return {
        ...state,
        user: null,
        token: null,
        refreshToken: null,
        isAuthenticated: false,
        error: null,
      };
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
      };
    case 'TOKEN_REFRESH':
      // Update tokens in localStorage
      localStorage.setItem('accessToken', action.payload.token);
      localStorage.setItem('refreshToken', action.payload.refreshToken);

      // Update tokens in cookies
      setCookie('accessToken', action.payload.token, { path: '/', sameSite: true });
      setCookie('refreshToken', action.payload.refreshToken, { path: '/', sameSite: true });

      return {
        ...state,
        token: action.payload.token,
        refreshToken: action.payload.refreshToken,
        isLoading: false,
      };
    default:
      return state;
  }
};

// Provider component
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Check for existing tokens on initial load
  useEffect(() => {
    const accessToken = localStorage.getItem('accessToken');
    const refreshToken = localStorage.getItem('refreshToken');
    const userId = localStorage.getItem('userId');

    if (accessToken && refreshToken && userId) {
      // In a real app, you would validate the token here
      // For now, we'll just set the state assuming the token is valid
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: {
          user: { id: userId },
          token: accessToken,
          refreshToken: refreshToken,
        },
      });

      // Also set cookies for middleware access if they don't exist
      if (!getCookie('accessToken')) {
        setCookie('accessToken', accessToken, { path: '/', sameSite: true });
      }
      if (!getCookie('refreshToken')) {
        setCookie('refreshToken', refreshToken, { path: '/', sameSite: true });
      }
      if (!getCookie('userId')) {
        setCookie('userId', userId, { path: '/', sameSite: true });
      }
    }
  }, []);

  // Login function
  const login = async (email: string, password: string) => {
    dispatch({ type: 'LOGIN_START' });

    try {
      // Normalize email to lowercase and trim whitespace
      const normalizedEmail = email.toLowerCase().trim();
      
      // Validate inputs
      if (!normalizedEmail || !password) {
        throw new Error('Email and password are required');
      }

      // Prepare form data
      const formData = new URLSearchParams();
      formData.append('email', normalizedEmail);
      formData.append('password', password);

      console.log('Attempting login for email:', normalizedEmail); // Debug log

      const response = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData,
      });

      console.log('Login response status:', response.status); // Debug log

      // Check if the response is ok before parsing JSON
      if (!response.ok) {
        let errorMessage = 'Login failed. Please check your email and password.';

        try {
          // Check if response has content and is JSON
          const contentType = response.headers.get('content-type');
          if (contentType && contentType.includes('application/json')) {
            const errorData = await response.json();
            errorMessage = errorData.detail || errorData.message || errorMessage;
            console.error('Login error data:', errorData); // Debug log
          } else {
            // If not JSON, get text response
            const errorText = await response.text();
            if (errorText) {
              errorMessage = errorText;
            }
            console.error('Login error text:', errorText); // Debug log
          }
        } catch (e) {
          console.error('Failed to parse error response:', e);
          // Use the default error message if parsing fails
        }

        // Provide more helpful error message
        if (response.status === 401) {
          errorMessage = 'Incorrect email or password. Please make sure you have registered and are using the correct credentials.';
        } else if (response.status === 0 || response.status >= 500) {
          errorMessage = 'Unable to connect to the server. Please make sure the backend server is running.';
        }

        console.error('Login error response:', errorMessage); // Debug log
        throw new Error(errorMessage);
      }

      const data = await response.json();

      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: {
          user: { id: data.user_id },
          token: data.access_token,
          refreshToken: data.refresh_token,
        },
      });
    } catch (error: any) {
      const errorMessage = error.message || 'Login failed';
      console.error('Login error caught:', error); // Debug log
      dispatch({
        type: 'LOGIN_FAILURE',
        payload: errorMessage,
      });
      throw error;
    }
  };

  // Register function
  const register = async (email: string, password: string) => {
    dispatch({ type: 'REGISTER_START' });

    try {
      // Normalize email to lowercase and trim whitespace
      const normalizedEmail = email.toLowerCase().trim();
      
      // Validate inputs
      if (!normalizedEmail || !password) {
        throw new Error('Email and password are required');
      }

      const response = await fetch('/api/v1/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: normalizedEmail,
          password,
        }),
      });

      // Check if the response is ok before parsing JSON
      if (!response.ok) {
        let errorMessage = `HTTP error! Status: ${response.status}`;

        try {
          // Check if response has content and is JSON
          const contentType = response.headers.get('content-type');
          if (contentType && contentType.includes('application/json')) {
            const errorData = await response.json();
            errorMessage = errorData.detail || errorData.message || errorMessage;
          } else {
            // If not JSON, get text response
            const errorText = await response.text();
            if (errorText) {
              errorMessage = errorText;
            }
          }
        } catch (e) {
          console.error('Failed to parse registration error response:', e);
          // Use the default error message if parsing fails
        }

        console.error('Registration error response:', errorMessage); // Debug log
        throw new Error(errorMessage);
      }

      const data = await response.json();

      dispatch({
        type: 'REGISTER_SUCCESS',
        payload: {
          user: { id: data.user_id },
          token: data.access_token,
          refreshToken: data.refresh_token,
        },
      });
    } catch (error: any) {
      const errorMessage = error.message || 'Registration failed';
      dispatch({
        type: 'REGISTER_FAILURE',
        payload: errorMessage,
      });
      throw error;
    }
  };

  // Logout function
  const logout = () => {
    // Remove tokens from localStorage
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('userId');

    // Remove tokens from cookies
    deleteCookie('accessToken', { path: '/' });
    deleteCookie('refreshToken', { path: '/' });
    deleteCookie('userId', { path: '/' });

    dispatch({ type: 'LOGOUT' });
  };

  // Clear error function
  const clearError = () => {
    dispatch({ type: 'SET_ERROR', payload: null });
  };

  // Function to refresh token
  const refreshTokenFunction = async () => {
    const storedRefreshToken = localStorage.getItem('refreshToken');

    if (!storedRefreshToken) {
      logout();
      return;
    }

    try {
      const response = await fetch('/api/v1/auth/refresh', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          refresh_token: storedRefreshToken,
        }),
      });

      // Check if the response is ok before parsing JSON
      if (!response.ok) {
        let errorMessage = `HTTP error! Status: ${response.status}`;

        try {
          // Check if response has content and is JSON
          const contentType = response.headers.get('content-type');
          if (contentType && contentType.includes('application/json')) {
            const errorData = await response.json();
            errorMessage = errorData.detail || errorData.message || errorMessage;
          } else {
            // If not JSON, get text response
            const errorText = await response.text();
            if (errorText) {
              errorMessage = errorText;
            }
          }
        } catch (e) {
          console.error('Failed to parse refresh token error response:', e);
          // Use the default error message if parsing fails
        }

        console.error('Refresh token error response:', errorMessage); // Debug log
        throw new Error(errorMessage);
      }

      const data = await response.json();

      dispatch({
        type: 'TOKEN_REFRESH',
        payload: {
          token: data.access_token,
          refreshToken: data.refresh_token,
        },
      });
    } catch (error: any) {
      console.error('Token refresh failed:', error);
      logout(); // If refresh fails, log out the user
    }
  };

  // Check if access token is expired and refresh if needed
  useEffect(() => {
    if (state.token && state.isAuthenticated) {
      const tokenPayload = JSON.parse(atob(state.token.split('.')[1]));
      const expiryTime = tokenPayload.exp * 1000;
      const currentTime = Date.now();
      
      // Refresh token 1 minute before expiry
      if (expiryTime - currentTime < 60000) {
        refreshTokenFunction();
      }
    }
  }, [state.token, state.isAuthenticated]);

  return (
    <AuthContext.Provider
      value={{
        state,
        login,
        register,
        logout,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Helper function to make authenticated API calls
const authenticatedFetch = async (url: string, options: RequestInit = {}) => {
  const token = localStorage.getItem('accessToken');
  const userId = localStorage.getItem('userId');

  if (!token || !userId) {
    // Redirect to auth page if no token is found
    window.location.href = '/auth';
    throw new Error('Authentication required');
  }

  // Replace 'me' in the URL with the actual user ID
  let actualUrl = url;

  // Handle different variations of 'me' in the URL
  actualUrl = actualUrl.replace(/\/users\/me\//g, `/users/${userId}/`);
  actualUrl = actualUrl.replace(/\/users\/me\b/g, `/users/${userId}`);

  // Prepend the API version to the URL if it doesn't already have it
  if (!actualUrl.startsWith('/api/v1')) {
    if (actualUrl.startsWith('/')) {
      actualUrl = `/api/v1${actualUrl}`;
    } else {
      actualUrl = `/api/v1/${actualUrl}`;
    }
  }

  const config: RequestInit = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  };

  const response = await fetch(actualUrl, config);

  // If the response is 401 (Unauthorized), redirect to auth page
  if (response.status === 401) {
    window.location.href = '/auth';
  }

  return response;
};

// Helper function to make authenticated API calls and parse JSON response
const authenticatedJsonFetch = async (url: string, options: RequestInit = {}) => {
  const response = await authenticatedFetch(url, options);

  // Check if the response is OK and has JSON content type before parsing
  if (!response.ok) {
    // Even if not OK, try to parse error response
    try {
      // Check if response has content and is JSON
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `HTTP error! Status: ${response.status}`);
      } else {
        // If not JSON, get text response
        const errorText = await response.text();
        throw new Error(errorText || `HTTP error! Status: ${response.status}`);
      }
    } catch (e) {
      // If parsing fails, return a generic error
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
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

// Hook to use the auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return { ...context, authenticatedFetch, authenticatedJsonFetch };
};