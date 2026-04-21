import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  ChartBarIcon,
  CalendarIcon,
  FolderIcon,
  CheckCircleIcon,
  UsersIcon,
  ArrowTrendingUpIcon,
} from '@heroicons/react/24/outline';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from 'recharts';
import { analyticsAPI } from '../services/api';
import toast from 'react-hot-toast';

const COLORS = ['#a855f7', '#ec4899', '#8b5cf6', '#d946ef', '#c084fc', '#e879f9'];

const Analytics: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<any>(null);
  const [eventData, setEventData] = useState<any[]>([]);
  const [projectData, setProjectData] = useState<any[]>([]);
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'year'>('month');

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const [overviewRes, eventsRes, projectsRes] = await Promise.all([
        analyticsAPI.getOverview(),
        analyticsAPI.getEventAnalytics(),
        analyticsAPI.getProjectAnalytics(),
      ]);

      setOverview(overviewRes.data);
      setEventData(eventsRes.data);
      setProjectData(projectsRes.data);
    } catch (error) {
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { name: 'Total Events', value: overview?.total_events || 0, icon: CalendarIcon, color: 'from-purple-500 to-purple-600' },
    { name: 'Active Projects', value: overview?.total_projects || 0, icon: FolderIcon, color: 'from-pink-500 to-pink-600' },
    { name: 'Tasks Completed', value: overview?.completed_todos || 0, icon: CheckCircleIcon, color: 'from-green-500 to-green-600' },
    { name: 'Team Members', value: overview?.total_users || 0, icon: UsersIcon, color: 'from-blue-500 to-blue-600' },
  ];

  const weeklyActivity = [
    { name: 'Mon', events: 4, tasks: 7 },
    { name: 'Tue', events: 3, tasks: 5 },
    { name: 'Wed', events: 5, tasks: 8 },
    { name: 'Thu', events: 6, tasks: 6 },
    { name: 'Fri', events: 4, tasks: 9 },
    { name: 'Sat', events: 2, tasks: 3 },
    { name: 'Sun', events: 1, tasks: 2 },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
          Analytics Dashboard
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Track your performance and insights</p>
      </div>

      {/* Time Range Selector */}
      <div className="flex gap-2">
        {(['week', 'month', 'year'] as const).map((range) => (
          <button
            key={range}
            onClick={() => setTimeRange(range)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              timeRange === range
                ? 'bg-purple-600 text-white'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-purple-50 dark:hover:bg-gray-700'
            }`}
          >
            {range.charAt(0).toUpperCase() + range.slice(1)}
          </button>
        ))}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm ring-1 ring-purple-100 dark:ring-gray-700"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-lg bg-gradient-to-r ${stat.color} bg-opacity-10`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
              <ArrowTrendingUpIcon className="h-5 w-5 text-green-500" />
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{stat.name}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Activity */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm ring-1 ring-purple-100 dark:ring-gray-700"
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Weekly Activity</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyActivity}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e9d5ff" />
                <XAxis dataKey="name" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    borderRadius: '8px',
                    border: '1px solid #e9d5ff',
                  }}
                />
                <Legend />
                <Bar dataKey="events" fill="#a855f7" name="Events" />
                <Bar dataKey="tasks" fill="#ec4899" name="Tasks" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Event Categories */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm ring-1 ring-purple-100 dark:ring-gray-700"
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Event Categories</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={eventData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {eventData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    borderRadius: '8px',
                    border: '1px solid #e9d5ff',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Project Progress */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm ring-1 ring-purple-100 dark:ring-gray-700"
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Project Progress</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={projectData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e9d5ff" />
                <XAxis type="number" domain={[0, 100]} stroke="#6b7280" />
                <YAxis type="category" dataKey="name" width={150} stroke="#6b7280" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    borderRadius: '8px',
                    border: '1px solid #e9d5ff',
                  }}
                  formatter={(value) => [`${value}%`, 'Progress']}
                />
                <Bar dataKey="progress" fill="#a855f7" radius={[0, 4, 4, 0]}>
                  {projectData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-r from-purple-600 to-purple-700 rounded-xl p-6 text-white">
          <ChartBarIcon className="h-8 w-8 mb-3 opacity-80" />
          <p className="text-3xl font-bold">{overview?.total_events || 0}</p>
          <p className="text-purple-100">Total Events Created</p>
        </div>
        
        <div className="bg-gradient-to-r from-pink-600 to-pink-700 rounded-xl p-6 text-white">
          <CheckCircleIcon className="h-8 w-8 mb-3 opacity-80" />
          <p className="text-3xl font-bold">{overview?.completed_todos || 0}</p>
          <p className="text-pink-100">Tasks Completed</p>
        </div>
        
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-6 text-white">
          <CalendarIcon className="h-8 w-8 mb-3 opacity-80" />
          <p className="text-3xl font-bold">{overview?.upcoming_meetings || 0}</p>
          <p className="text-blue-100">Upcoming Meetings</p>
        </div>
      </div>
    </div>
  );
};

export default Analytics;