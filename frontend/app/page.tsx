"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import Header from "@/components/Header";

export default function Home() {
  const router = useRouter();
  const { state } = useAuth();

  useEffect(() => {
    // Wait for auth state to be loaded before making redirect decisions
    if (!state.isLoading) {
      if (state.isAuthenticated) {
        router.push("/dashboard");
      } else {
        router.push("/auth");
      }
    }
  }, [state.isAuthenticated, state.isLoading, router]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {state.isLoading ? (
          <div className="flex justify-center items-center h-96">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : (
          <div className="text-center py-12">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Welcome to Todo App</h1>
            <p className="text-gray-700 mb-8">Get started by logging in or creating an account</p>
          </div>
        )}
      </main>
    </div>
  );
}