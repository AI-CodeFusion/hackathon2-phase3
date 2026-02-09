"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import Header from "@/components/Header";

// Define the Todo type based on the backend schema
type Todo = {
  id: string; // UUID from backend
  title: string;
  description?: string;
  is_completed: boolean;
  due_date?: string;
  user_id: string;
  created_at: string;
  updated_at: string;
};

export default function Dashboard() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const router = useRouter();
  const { state, logout, authenticatedJsonFetch } = useAuth();

  // Check if user is authenticated, if not redirect to auth page
  useEffect(() => {
    if (!state.isAuthenticated && !state.isLoading) {
      router.push("/auth");
    } else if (state.isAuthenticated) {
      fetchTodos();
    }
  }, [state.isAuthenticated, state.isLoading, router]);

  const fetchTodos = async () => {
    try {
      setLoading(true);
      const data: Todo[] = await authenticatedJsonFetch('/api/v1/users/me/tasks');
      setTodos(data);
    } catch (err: any) {
      setError(err.message || "Failed to load todos");
      console.error("Error fetching todos:", err);
    } finally {
      setLoading(false);
    }
  };

  const addTodo = async () => {
    if (inputValue.trim() === "") return;

    try {
      const newTodo: Todo = await authenticatedJsonFetch('/api/v1/users/me/tasks', {
        method: "POST",
        body: JSON.stringify({
          title: inputValue,
          is_completed: false
        })
      });

      setTodos([...todos, newTodo]);
      setInputValue("");
    } catch (err: any) {
      setError(err.message || "Failed to add todo");
      console.error("Error adding todo:", err);
    }
  };

  const toggleTodo = async (id: string) => {
    try {
      const todo = todos.find(t => t.id === id);
      if (!todo) return;

      const updatedTodo: Todo = await authenticatedJsonFetch(`/api/v1/users/me/tasks/${id}`, {
        method: "PUT",
        body: JSON.stringify({
          is_completed: !todo.is_completed
        })
      });

      setTodos(todos.map(t => t.id === id ? updatedTodo : t));
    } catch (err: any) {
      setError(err.message || "Failed to update todo");
      console.error("Error updating todo:", err);
    }
  };

  const deleteTodo = async (id: string) => {
    try {
      await authenticatedJsonFetch(`/api/v1/users/me/tasks/${id}`, {
        method: "DELETE",
      });

      setTodos(todos.filter(t => t.id !== id));
    } catch (err: any) {
      setError(err.message || "Failed to delete todo");
      console.error("Error deleting todo:", err);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      addTodo();
    }
  };

  const handleLogout = () => {
    logout();
    router.push("/auth");
  };

  if (!state.isAuthenticated) {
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

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-900">My Todos</h1>
          </div>

          {error && (
            <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-lg">
              {error}
            </div>
          )}

          <div className="flex mb-6">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addTodo()}
              placeholder="What needs to be done?"
              className="flex-grow px-4 py-3 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
              aria-label="Add a new task"
            />
            <button
              onClick={addTodo}
              className="px-6 py-3 bg-blue-600 text-white font-medium rounded-r-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              aria-label="Add task"
            >
              Add
            </button>
          </div>

          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500"></div>
            </div>
          ) : (
            <ul className="space-y-3">
              {todos.length === 0 ? (
                <li className="text-center py-8 text-gray-700">
                  No todos yet. Add one above!
                </li>
              ) : (
                todos.map((todo) => (
                  <li
                    key={todo.id}
                    className={`flex items-center justify-between p-4 border rounded-lg ${
                      todo.is_completed ? 'bg-green-50' : 'bg-white'
                    }`}
                  >
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        checked={todo.is_completed}
                        onChange={() => toggleTodo(todo.id)}
                        className="h-5 w-5 text-blue-600 rounded focus:ring-blue-500"
                        aria-label={`Mark "${todo.title}" as ${todo.is_completed ? "incomplete" : "complete"}`}
                      />
                      <span
                        className={`ml-3 text-lg ${
                          todo.is_completed ? 'line-through text-gray-500' : 'text-gray-900'
                        }`}
                        onClick={() => toggleTodo(todo.id)}
                      >
                        {todo.title}
                      </span>
                    </div>
                    <button
                      onClick={() => deleteTodo(todo.id)}
                      className="text-red-600 hover:text-red-800"
                      aria-label={`Delete "${todo.title}"`}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                  </li>
                ))
              )}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
}