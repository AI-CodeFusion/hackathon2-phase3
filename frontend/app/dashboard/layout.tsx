"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import Header from "@/components/Header";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { state } = useAuth();

  useEffect(() => {
    // If user is not authenticated, redirect to auth page
    if (!state.isAuthenticated && !state.isLoading) {
      router.push("/auth");
    }
  }, [state.isAuthenticated, state.isLoading, router]);

  // Show loading state while checking authentication
  if (!state.isAuthenticated && state.isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-center items-center h-96">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        </main>
      </div>
    );
  }

  // If authenticated, show the protected content
  if (state.isAuthenticated) {
    return <>{children}</>;
  }

  // If not authenticated and not loading, we'll redirect via useEffect
  return null;
}