// tests/integration/auth-flow.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import LoginForm from '@/components/LoginForm';
import SignupForm from '@/components/SignupForm';

// Mock the router
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
}));

// Mock fetch globally
vi.stubGlobal('fetch', vi.fn());

describe('Authentication Flow Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    // Reset localStorage
    Storage.prototype.getItem = vi.fn(() => null);
    Storage.prototype.setItem = vi.fn();
    Storage.prototype.removeItem = vi.fn();
  });

  describe('Signup Flow', () => {
    it('should allow user to register with valid credentials', async () => {
      // Mock successful registration response
      const mockFetchPromise = Promise.resolve({
        ok: true,
        status: 200,
        json: () => Promise.resolve({
          access_token: 'mock-access-token',
          refresh_token: 'mock-refresh-token',
          user_id: 'mock-user-id',
        }),
      });
      vi.mocked(fetch).mockReturnValue(mockFetchPromise);

      render(
        <AuthProvider>
          <SignupForm />
        </AuthProvider>
      );

      // Fill in form fields
      fireEvent.change(screen.getByLabelText(/email address/i), {
        target: { value: 'test@example.com' },
      });
      fireEvent.change(screen.getByLabelText(/password/i), {
        target: { value: 'SecurePassword123!' },
      });
      fireEvent.change(screen.getByLabelText(/confirm password/i), {
        target: { value: 'SecurePassword123!' },
      });

      // Submit the form
      fireEvent.click(screen.getByRole('button', { name: /sign up/i }));

      // Wait for the registration to complete
      await waitFor(() => {
        expect(screen.getByText(/creating account\.\.\./i)).toBeInTheDocument();
      });
    });

    it('should show error for duplicate email registration', async () => {
      // Mock registration failure response
      const mockFetchPromise = Promise.resolve({
        ok: false,
        status: 400,
        json: () => Promise.resolve({
          detail: 'Email already registered',
        }),
      });
      vi.mocked(fetch).mockReturnValue(mockFetchPromise);

      render(
        <AuthProvider>
          <SignupForm />
        </AuthProvider>
      );

      // Fill in form fields
      fireEvent.change(screen.getByLabelText(/email address/i), {
        target: { value: 'existing@example.com' },
      });
      fireEvent.change(screen.getByLabelText(/password/i), {
        target: { value: 'SecurePassword123!' },
      });
      fireEvent.change(screen.getByLabelText(/confirm password/i), {
        target: { value: 'SecurePassword123!' },
      });

      // Submit the form
      fireEvent.click(screen.getByRole('button', { name: /sign up/i }));

      // Wait for the error to appear
      await waitFor(() => {
        expect(screen.getByText(/email already registered/i)).toBeInTheDocument();
      });
    });
  });

  describe('Login Flow', () => {
    it('should allow user to login with valid credentials', async () => {
      // Mock successful login response
      const mockFetchPromise = Promise.resolve({
        ok: true,
        status: 200,
        json: () => Promise.resolve({
          access_token: 'mock-access-token',
          refresh_token: 'mock-refresh-token',
          user_id: 'mock-user-id',
        }),
      });
      vi.mocked(fetch).mockReturnValue(mockFetchPromise);

      render(
        <AuthProvider>
          <LoginForm />
        </AuthProvider>
      );

      // Fill in form fields
      fireEvent.change(screen.getByLabelText(/email address/i), {
        target: { value: 'test@example.com' },
      });
      fireEvent.change(screen.getByLabelText(/password/i), {
        target: { value: 'SecurePassword123!' },
      });

      // Submit the form
      fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

      // Wait for the login to complete
      await waitFor(() => {
        expect(screen.getByText(/signing in\.\.\./i)).toBeInTheDocument();
      });
    });

    it('should show error for invalid credentials', async () => {
      // Mock login failure response
      const mockFetchPromise = Promise.resolve({
        ok: false,
        status: 401,
        json: () => Promise.resolve({
          detail: 'Incorrect email or password',
        }),
      });
      vi.mocked(fetch).mockReturnValue(mockFetchPromise);

      render(
        <AuthProvider>
          <LoginForm />
        </AuthProvider>
      );

      // Fill in form fields
      fireEvent.change(screen.getByLabelText(/email address/i), {
        target: { value: 'test@example.com' },
      });
      fireEvent.change(screen.getByLabelText(/password/i), {
        target: { value: 'WrongPassword!' },
      });

      // Submit the form
      fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

      // Wait for the error to appear
      await waitFor(() => {
        expect(screen.getByText(/incorrect email or password/i)).toBeInTheDocument();
      });
    });
  });
});