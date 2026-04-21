import React, { useState, useEffect } from 'react';
import { motion, Reorder } from 'framer-motion';
import {
  PlusIcon,
  CheckCircleIcon,
  ClockIcon,
  FlagIcon,
  FunnelIcon,
  CalendarIcon
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import axios from 'axios';
import toast from 'react-hot-toast';

interface Todo {
  id: string;
  title: string;
  description: string;
  project_id: string;
  project_name: string;
  assigned_to: string;
  assignee_name: string;
  status: 'pending' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  due_date: string;
  created_at: string;
}

const Todos: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'in_progress' | 'completed'>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'low' | 'medium' | 'high'>('all');
  const [newTodo, setNewTodo] = useState({
    title: '',
    description: '',
    project_id: '',
    priority: 'medium',
    due_date: ''
  });

  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/todos');
      setTodos(response.data);
    } catch (error) {
      toast.error('Failed to fetch todos');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:8080/api/todos', newTodo);
      toast.success('Task created successfully');
      setShowCreateModal(false);
      setNewTodo({ title: '', description: '', project_id: '', priority: 'medium', due_date: '' });
      fetchTodos();
    } catch (error) {
      toast.error('Failed to create task');
    }
  };

  const handleUpdateStatus = async (todoId: string, status: string) => {
    try {
      await axios.put(`http://localhost:8080/api/todos/${todoId}`, { status });
      toast.success('Task updated');
      fetchTodos();
    } catch (error) {
      toast.error('Failed to update task');
    }
  };

  const handleDeleteTodo = async (todoId: string) => {
    if (!confirm('Are you sure you want to delete this task?')) return;
    
    try {
      await axios.delete(`http://localhost:8080/api/todos/${todoId}`);
      toast.success('Task deleted');
      fetchTodos();
    } catch (error) {
      toast.error('Failed to delete task');
    }
  };

  const filteredTodos = todos.filter(todo => {
    if (filter !== 'all' && todo.status !== filter) return false;
    if (priorityFilter !== 'all' && todo.priority !== priorityFilter) return false;
    return true;
  });

  const groupedTodos = {
    pending: filteredTodos.filter(t => t.status === 'pending'),
    in_progress: filteredTodos.filter(t => t.status === 'in_progress'),
    completed: filteredTodos.filter(t => t.status === 'completed'),
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'low': return 'text-green-600 bg-green-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            Tasks
          </h1>
          <p className="text-gray-600 mt-1">Manage your tasks and todos</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:from-purple-700 hover:to-pink-700 transition-all"
        >
          <PlusIcon className="h-5 w-5" />
          Create Task
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm ring-1 ring-purple-100 p-4">
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <FunnelIcon className="h-5 w-5 text-gray-400" />
            <span className="text-sm font-medium text-gray-700">Status:</span>
            <div className="flex gap-1">
              {(['all', 'pending', 'in_progress', 'completed'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1 text-sm rounded-md transition-colors ${
                    filter === f
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {f.replace('_', ' ').charAt(0).toUpperCase() + f.replace('_', ' ').slice(1)}
                </button>
              ))}
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <FlagIcon className="h-5 w-5 text-gray-400" />
            <span className="text-sm font-medium text-gray-700">Priority:</span>
            <div className="flex gap-1">
              {(['all', 'low', 'medium', 'high'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setPriorityFilter(p)}
                  className={`px-3 py-1 text-sm rounded-md transition-colors ${
                    priorityFilter === p
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Task Board */}
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl shadow-sm ring-1 ring-purple-100 p-4 animate-pulse">
              <div className="h-6 bg-purple-100 rounded w-1/3 mb-4"></div>
              <div className="space-y-3">
                <div className="h-24 bg-purple-50 rounded"></div>
                <div className="h-24 bg-purple-50 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Pending Column */}
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">
                Pending
                <span className="ml-2 text-sm text-gray-500">
                  {groupedTodos.pending.length}
                </span>
              </h3>
              <ClockIcon className="h-5 w-5 text-gray-400" />
            </div>
            
            <Reorder.Group
              axis="y"
              values={groupedTodos.pending}
              onReorder={() => {}}
              className="space-y-3"
            >
              {groupedTodos.pending.map((todo) => (
                <Reorder.Item key={todo.id} value={todo}>
                  <motion.div
                    layout
                    className="bg-white rounded-lg p-4 shadow-sm ring-1 ring-purple-100 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-gray-900">{todo.title}</h4>
                      <span className={`px-2 py-1 text-xs rounded-full ${getPriorityColor(todo.priority)}`}>
                        {todo.priority}
                      </span>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-3">{todo.description}</p>
                    
                    <div className="flex items-center justify-between">
                      <div className="text-xs text-gray-500">
                        <CalendarIcon className="inline h-3 w-3 mr-1" />
                        {format(new Date(todo.due_date), 'MMM dd')}
                      </div>
                      
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleUpdateStatus(todo.id, 'in_progress')}
                          className="text-xs text-purple-600 hover:text-purple-700"
                        >
                          Start
                        </button>
                        <button
                          onClick={() => handleDeleteTodo(todo.id)}
                          className="text-xs text-red-600 hover:text-red-700"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </motion.div>
                </Reorder.Item>
              ))}
            </Reorder.Group>
          </div>

          {/* In Progress Column */}
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">
                In Progress
                <span className="ml-2 text-sm text-gray-500">
                  {groupedTodos.in_progress.length}
                </span>
              </h3>
              <ClockIcon className="h-5 w-5 text-yellow-500" />
            </div>
            
            <Reorder.Group
              axis="y"
              values={groupedTodos.in_progress}
              onReorder={() => {}}
              className="space-y-3"
            >
              {groupedTodos.in_progress.map((todo) => (
                <Reorder.Item key={todo.id} value={todo}>
                  <motion.div
                    layout
                    className="bg-white rounded-lg p-4 shadow-sm ring-1 ring-purple-100 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-gray-900">{todo.title}</h4>
                      <span className={`px-2 py-1 text-xs rounded-full ${getPriorityColor(todo.priority)}`}>
                        {todo.priority}
                      </span>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-3">{todo.description}</p>
                    
                    <div className="flex items-center justify-between">
                      <div className="text-xs text-gray-500">
                        <CalendarIcon className="inline h-3 w-3 mr-1" />
                        {format(new Date(todo.due_date), 'MMM dd')}
                      </div>
                      
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleUpdateStatus(todo.id, 'completed')}
                          className="text-xs text-green-600 hover:text-green-700"
                        >
                          Complete
                        </button>
                        <button
                          onClick={() => handleDeleteTodo(todo.id)}
                          className="text-xs text-red-600 hover:text-red-700"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </motion.div>
                </Reorder.Item>
              ))}
            </Reorder.Group>
          </div>

          {/* Completed Column */}
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">
                Completed
                <span className="ml-2 text-sm text-gray-500">
                  {groupedTodos.completed.length}
                </span>
              </h3>
              <CheckCircleIcon className="h-5 w-5 text-green-500" />
            </div>
            
            <Reorder.Group
              axis="y"
              values={groupedTodos.completed}
              onReorder={() => {}}
              className="space-y-3"
            >
              {groupedTodos.completed.map((todo) => (
                <Reorder.Item key={todo.id} value={todo}>
                  <motion.div
                    layout
                    className="bg-white rounded-lg p-4 shadow-sm ring-1 ring-purple-100 opacity-75"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-gray-900 line-through">{todo.title}</h4>
                      <span className={`px-2 py-1 text-xs rounded-full ${getPriorityColor(todo.priority)}`}>
                        {todo.priority}
                      </span>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-3 line-through">{todo.description}</p>
                    
                    <div className="flex items-center justify-end">
                      <button
                        onClick={() => handleDeleteTodo(todo.id)}
                        className="text-xs text-red-600 hover:text-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  </motion.div>
                </Reorder.Item>
              ))}
            </Reorder.Group>
          </div>
        </div>
      )}

      {/* Create Task Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl shadow-xl max-w-md w-full p-6"
          >
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Create New Task</h2>
            
            <form onSubmit={handleCreateTodo} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  value={newTodo.title}
                  onChange={(e) => setNewTodo({ ...newTodo, title: e.target.value })}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={newTodo.description}
                  onChange={(e) => setNewTodo({ ...newTodo, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Priority
                </label>
                <select
                  value={newTodo.priority}
                  onChange={(e) => setNewTodo({ ...newTodo, priority: e.target.value as any })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Due Date
                </label>
                <input
                  type="datetime-local"
                  value={newTodo.due_date}
                  onChange={(e) => setNewTodo({ ...newTodo, due_date: e.target.value })}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>
              
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700"
                >
                  Create
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Todos;