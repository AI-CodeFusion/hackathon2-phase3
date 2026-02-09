// app/dashboard/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useTasks } from '@/hooks/use-tasks';
import { useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/auth/protected-route';
import TaskList from '@/components/task/task-list';
import TaskForm from '@/components/task/task-form';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const DashboardPage = () => {
  const { state, logout } = useAuth();
  const user = state.user;
  const {
    tasks,
    loading,
    error,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    toggleTaskCompletion
  } = useTasks();
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<any>(null);
  const router = useRouter();

  // Fetch tasks when component mounts
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleCreateTask = async (taskData: any) => {
    const newTask = await createTask(taskData);
    if (newTask) {
      setShowForm(false);
    }
  };

  const handleUpdateTask = async () => {
    if (editingTask) {
      const updatedTask = await updateTask(editingTask.id, editingTask);
      if (updatedTask) {
        setEditingTask(null);
      }
    }
  };

  const handleEditTask = (task: any) => {
    setEditingTask(task);
    setShowForm(true);
  };

  const handleCancelEdit = () => {
    setEditingTask(null);
    setShowForm(false);
  };

  const handleLogout = () => {
    logout();
    router.push('/auth');
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-8 sm:py-12 px-4">
        <div className="container mx-auto max-w-6xl">
          {/* Header Section */}
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 fade-in">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h1 className="text-3xl sm:text-4xl font-bold text-gray-800">Task Dashboard</h1>
                <p className="text-gray-600 mt-2">Organize and manage your tasks efficiently</p>
              </div>
              <div className="flex items-center space-x-4 w-full sm:w-auto">
                <div className="flex items-center space-x-2 bg-blue-50 rounded-full px-4 py-2">
                  <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold">
                    {user?.name?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                  <span className="text-gray-700 font-medium">{user?.name || user?.email}</span>
                </div>
                <Button
                  variant="outline"
                  onClick={handleLogout}
                  className="w-full sm:w-auto border-blue-500 text-blue-500 hover:bg-blue-50 hover:text-blue-700 transition-colors"
                >
                  Logout
                </Button>
              </div>
            </div>
          </div>

          {/* Stats and Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Stats Cards */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white rounded-2xl shadow-lg p-6 fade-in">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Overview</h2>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                    <span className="text-gray-600">Total Tasks</span>
                    <span className="text-lg font-bold text-blue-600">{tasks.length}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                    <span className="text-gray-600">Completed</span>
                    <span className="text-lg font-bold text-green-600">
                      {tasks.filter(task => task.isCompleted).length}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
                    <span className="text-gray-600">Pending</span>
                    <span className="text-lg font-bold text-yellow-600">
                      {tasks.filter(task => !task.isCompleted).length}
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-white rounded-2xl shadow-lg p-6 fade-in">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Quick Actions</h2>
                <div className="space-y-3">
                  <Button
                    className="w-full py-4 text-base bg-blue-500 hover:bg-blue-600 text-white"
                    onClick={() => setShowForm(true)}
                  >
                    + Create New Task
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full py-4 text-base border-gray-300 text-gray-700 hover:bg-gray-50"
                    onClick={fetchTasks}
                  >
                    Refresh Tasks
                  </Button>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Task List */}
              <div className="bg-white rounded-2xl shadow-lg p-6 fade-in">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-800">Your Tasks</h2>
                  <span className="text-sm text-gray-500">
                    {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
                  </span>
                </div>

                <TaskList
                  tasks={tasks}
                  loading={loading}
                  error={error}
                  onToggleCompletion={toggleTaskCompletion}
                  onDelete={deleteTask}
                />
              </div>

              {/* Task Form Card */}
              <div className="bg-white rounded-2xl shadow-lg p-6 fade-in">
                <Card className="border-0 shadow-none">
                  <CardHeader>
                    <CardTitle className="text-xl sm:text-2xl text-gray-800">
                      {showForm
                        ? (editingTask ? 'Edit Task' : 'Create New Task')
                        : 'Manage Tasks'}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {!showForm ? (
                      <div className="space-y-6">
                        <div className="text-center py-8">
                          <div className="mx-auto bg-gray-100 rounded-full w-16 h-16 flex items-center justify-center mb-4">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                          </div>
                          <h3 className="text-lg font-medium text-gray-900 mb-1">No task selected</h3>
                          <p className="text-gray-500 mb-6">Create a new task or select an existing one to edit</p>
                          <Button
                            className="py-4 px-8 text-base bg-blue-500 hover:bg-blue-600 text-white"
                            onClick={() => setShowForm(true)}
                          >
                            Create New Task
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <TaskForm
                        onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
                        onCancel={handleCancelEdit}
                        initialData={editingTask}
                        isEditing={!!editingTask}
                      />
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default DashboardPage;