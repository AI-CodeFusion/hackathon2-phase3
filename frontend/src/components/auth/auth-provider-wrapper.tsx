// components/auth/auth-provider-wrapper.tsx
'use client';

import React, { ReactNode, useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';

interface AuthProviderWrapperProps {
  children: ReactNode;
}

const AuthProviderWrapper: React.FC<AuthProviderWrapperProps> = ({ children }) => {
  const { state } = useAuth();
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    // Wait for auth state to be initialized
    if (!state.isLoading) {
      setIsCheckingAuth(false);
    }
  }, [state.isLoading]);

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <div className="max-w-md w-full space-y-8">
          <div className="text-center">
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500"></div>
            </div>
            <h3 className="mt-4 text-lg font-medium text-gray-900">Loading...</h3>
            <p className="mt-2 text-gray-600">Verifying your authentication status...</p>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default AuthProviderWrapper;