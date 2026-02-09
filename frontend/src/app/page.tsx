// app/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useTasks } from '@/hooks/use-tasks';

export default function TodoPage() {
  const { tasks, loading, error, fetchTasks, createTask, deleteTask, toggleTaskCompletion } = useTasks();
  const [inputValue, setInputValue] = useState('');

  useEffect(() => {
    // Load tasks when component mounts
    fetchTasks();
  }, [fetchTasks]);

  const addTodo = async () => {
    if (inputValue.trim() !== '') {
      await createTask({ title: inputValue });
      setInputValue('');
    }
  };

  const toggleTodo = async (id: string) => {
    await toggleTaskCompletion(id);
  };

  const deleteTodo = async (id: string) => {
    await deleteTask(id);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      addTodo();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6">
        <div className="max-w-md mx-auto bg-white rounded-lg shadow-md overflow-hidden">
          <div className="p-6 text-center">
            <p>Loading tasks...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6">
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-md overflow-hidden">
        <div className="p-6">
          <h1 className="text-3xl font-bold text-center text-gray-800 mb-8">Todo App</h1>

          {error && (
            <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
              {error}
            </div>
          )}

          <div className="flex mb-6">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Add a new todo..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              onClick={addTodo}
              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-r-lg transition duration-200"
            >
              Add
            </button>
          </div>

          <ul className="space-y-3">
            {tasks.length === 0 ? (
              <li className="text-center text-gray-500 py-4">No todos yet. Add one above!</li>
            ) : (
              tasks.map((task) => (
                <li
                  key={task.id}
                  className="flex items-center justify-between p-3 border-b border-gray-200 last:border-b-0"
                >
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      checked={task.isCompleted}
                      onChange={() => toggleTodo(task.id)}
                      className="h-5 w-5 text-blue-500 rounded focus:ring-blue-400"
                    />
                    <span
                      className={`ml-3 ${task.isCompleted ? 'line-through text-gray-400' : 'text-gray-700'}`}
                    >
                      {task.title}
                    </span>
                  </div>
                  <button
                    onClick={() => deleteTodo(task.id)}
                    className="text-red-500 hover:text-red-700 ml-4"
                    aria-label="Delete todo"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4h-3.482a1 1 0 00-1 1v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}