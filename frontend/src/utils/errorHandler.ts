// utils/errorHandler.ts

// Handle different types of authentication errors
export const handleAuthError = (error: any): string => {
  if (error.response) {
    // Server responded with error status
    const status = error.response.status;
    
    switch (status) {
      case 400:
        return error.response.data.detail || 'Bad request. Please check your inputs.';
      case 401:
        return 'Unauthorized. Please check your credentials.';
      case 403:
        return 'Forbidden. You do not have permission to access this resource.';
      case 404:
        return 'Resource not found.';
      case 409: // Conflict - usually for duplicate email
        return error.response.data.detail || 'This email is already registered.';
      case 422:
        return 'Unprocessable entity. Please check your inputs.';
      case 500:
        return 'Server error. Please try again later.';
      default:
        return `Error ${status}. ${error.response.data.detail || 'Something went wrong.'}`;
    }
  } else if (error.request) {
    // Request was made but no response received
    return 'Network error. Please check your connection.';
  } else {
    // Something else happened
    return error.message || 'An unexpected error occurred.';
  }
};

// Handle different types of API errors
export const handleApiError = (error: any): string => {
  if (error.response) {
    // Server responded with error status
    const status = error.response.status;
    
    switch (status) {
      case 400:
        return error.response.data.detail || 'Bad request.';
      case 401:
        // Redirect to login if unauthorized
        window.location.href = '/auth';
        return 'Session expired. Redirecting to login...';
      case 403:
        return 'Access denied. You do not have permission to perform this action.';
      case 404:
        return 'Resource not found.';
      case 409:
        return error.response.data.detail || 'Conflict occurred.';
      case 422:
        return 'Invalid input. Please check your data.';
      case 500:
        return 'Server error. Please try again later.';
      default:
        return `Error ${status}. ${error.response.data.detail || 'Something went wrong.'}`;
    }
  } else if (error.request) {
    // Request was made but no response received
    return 'Network error. Please check your connection.';
  } else {
    // Something else happened
    return error.message || 'An unexpected error occurred.';
  }
};

// Handle edge cases for authentication
export const handleEdgeCases = {
  // Handle duplicate email registration
  handleDuplicateEmail: (error: any): boolean => {
    if (error.response && error.response.status === 409) {
      return true;
    }
    return false;
  },
  
  // Handle account deactivation
  handleAccountDeactivated: (error: any): boolean => {
    if (error.response && error.response.status === 401) {
      // Check if the error message indicates account deactivation
      const errorMessage = error.response.data.detail || '';
      if (errorMessage.toLowerCase().includes('deactivated') || 
          errorMessage.toLowerCase().includes('suspended')) {
        return true;
      }
    }
    return false;
  },
  
  // Handle service unavailability
  handleServiceUnavailable: (error: any): boolean => {
    if (error.response && error.response.status === 503) {
      return true;
    }
    return false;
  }
};