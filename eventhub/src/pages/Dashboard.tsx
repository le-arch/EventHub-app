import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  CalendarIcon, 
  UsersIcon, 
  FolderIcon, 
  CheckCircleIcon,
  ArrowTrendingUpIcon,
  ClockIcon,
  VideoCameraIcon,
  PlusIcon,
  ChevronRightIcon
} from '@heroicons/react/24/outline';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { format } from 'date-fns';
import { analyticsAPI, eventsAPI, projectsAPI, meetingsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

interface Stats {
  totalEvents: number;
  totalProjects: number;
  totalTodos: number;
  completedTodos: number;
  upcomingMeetings: number;
}

interface RecentEvent {
  id: string;
  title: string;
  start_date: string;
  category: string;
  attendee_count: number;
}

interface RecentProject {
  id: string;
  name: string;
  progress: number;
  status: string;
}

interface UpcomingMeeting {
  id: string;
  title: string;
  start_time: string;
  project_name: string;
}

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats>({
    totalEvents: 0,
    totalProjects: 0,
    totalTodos: 0,
    completedTodos: 0,
    upcomingMeetings: 0,
  });
  const [recentEvents, setRecentEvents] = useState<RecentEvent[]>([]);
  const [recentProjects, setRecentProjects] = useState<RecentProject[]>([]);
  const [upcomingMeetings, setUpcomingMeetings] = useState<UpcomingMeeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [weeklyData, setWeeklyData] = useState<any[]>([]);
  const [categoryData, setCategoryData] = useState<any[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [overviewRes, eventsRes, projectsRes, meetingsRes, eventAnalyticsRes] = await Promise.all([
        analyticsAPI.getOverview(),
        eventsAPI.getEvents({ limit: 5 }),
        projectsAPI.getProjects(),
        meetingsAPI.getMeetings(),
        analyticsAPI.getEventAnalytics(),
      ]);

      setStats(overviewRes.data);
      setRecentEvents(eventsRes.data.events.slice(0, 5));
      setRecentProjects(projectsRes.data.slice(0, 5));
      setUpcomingMeetings(meetingsRes.data.filter((m: any) => m.status === 'upcoming').slice(0, 3));
      setCategoryData(eventAnalyticsRes.data);

      // Generate mock weekly data
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const mockWeekly = days.map(day => ({
        name: day,
        completed: Math.floor(Math.random() * 10) + 5,
        total: Math.floor(Math.random() * 15) + 10,
      }));
      setWeeklyData(mockWeekly);

    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { 
      name: 'Total Events', 
      value: stats.totalEvents, 
      icon: CalendarIcon, 
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-100',
      iconColor: 'text-purple-600'
    },
    { 
      name: 'Active Projects', 
      value: stats.totalProjects, 
      icon: FolderIcon, 
      color: 'from-pink-500 to-pink-600',
      bgColor: 'bg-pink-100',
      iconColor: 'text-pink-600'
    },
    { 
      name: 'Tasks Completed', 
      value: stats.completedTodos, 
      icon: CheckCircleIcon, 
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-100',
      iconColor: 'text-green-600'
    },
    { 
      name: 'Upcoming Meetings', 
      value: stats.upcomingMeetings, 
      icon: VideoCameraIcon, 
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-100',
      iconColor: 'text-blue-600'
    },
  ];

  const COLORS = ['#a855f7', '#ec4899', '#8b5cf6', '#d946ef', '#c084fc', '#e879f9'];

  const recentActivities = [
    { id: 1, user: 'Sarah Chen', action: 'created event', target: 'Tech Conference 2024', time: '5 minutes ago', avatar: 'SC' },
    { id: 2, user: 'Mike Johnson', action: 'completed task', target: 'Update documentation', time: '1 hour ago', avatar: 'MJ' },
    { id: 3, user: 'Emma Watson', action: 'joined project', target: 'Mobile App Development', time: '2 hours ago', avatar: 'EW' },
    { id: 4, user: 'Alex Lee', action: 'scheduled meeting', target: 'Sprint Planning', time: '3 hours ago', avatar: 'AL' },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm animate-pulse">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-4"></div>
              <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-purple-600 via-purple-700 to-pink-600 p-8 text-white shadow-xl"
      >
        <div className="absolute inset-0 bg-grid-pattern opacity-10" />
        <div className="relative z-10">
          <h1 className="text-3xl font-bold">Welcome back, {user?.full_name?.split(' ')[0]}! 👋</h1>
          <p className="mt-2 text-purple-100">Here's what's happening with your events and projects today.</p>
          <div className="mt-6 flex flex-wrap gap-4">
            <Link
              to="/events/create"
              className="inline-flex items-center gap-2 rounded-lg bg-white/20 backdrop-blur-sm px-4 py-2 text-sm font-semibold hover:bg-white/30 transition-colors"
            >
              <PlusIcon className="h-5 w-5" />
              Create Event
            </Link>
            <Link
              to="/calendar"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-purple-700 hover:bg-purple-50 transition-colors"
            >
              <CalendarIcon className="h-5 w-5" />
              View Calendar
            </Link>
          </div>
        </div>
        <div className="absolute right-8 top-8 hidden lg:block">
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="text-6xl"
          >
            🎉
          </motion.div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="relative overflow-hidden rounded-xl bg-white dark:bg-gray-800 p-6 shadow-sm ring-1 ring-purple-100 dark:ring-gray-700 hover:shadow-lg transition-all duration-300"
          >
            <div className={`absolute top-0 right-0 h-16 w-16 translate-x-8 -translate-y-8 transform rounded-full bg-gradient-to-r ${stat.color} opacity-10`}></div>
            <div className="relative">
              <div className="flex items-center justify-between">
                <div className={`p-3 rounded-lg ${stat.bgColor} dark:bg-opacity-20`}>
                  <stat.icon className={`h-6 w-6 ${stat.iconColor}`} />
                </div>
                <ArrowTrendingUpIcon className="h-5 w-5 text-green-500" />
              </div>
              <p className="mt-4 text-3xl font-semibold text-gray-900 dark:text-white">{stat.value}</p>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{stat.name}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Progress Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="rounded-xl bg-white dark:bg-gray-800 p-6 shadow-sm ring-1 ring-purple-100 dark:ring-gray-700"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Weekly Progress</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Task completion overview</p>
            </div>
            <Link to="/analytics" className="text-sm text-purple-600 dark:text-purple-400 hover:text-purple-700">
              View Details →
            </Link>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyData}>
                <defs>
                  <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e9d5ff" />
                <XAxis dataKey="name" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    borderRadius: '8px',
                    border: '1px solid #e9d5ff'
                  }} 
                />
                <Area 
                  type="monotone" 
                  dataKey="completed" 
                  stroke="#a855f7" 
                  fillOpacity={1} 
                  fill="url(#colorCompleted)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Category Distribution */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="rounded-xl bg-white dark:bg-gray-800 p-6 shadow-sm ring-1 ring-purple-100 dark:ring-gray-700"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Event Categories</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Distribution by category</p>
            </div>
            <Link to="/events" className="text-sm text-purple-600 dark:text-purple-400 hover:text-purple-700">
              View All →
            </Link>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    borderRadius: '8px',
                    border: '1px solid #e9d5ff'
                  }} 
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            {categoryData.slice(0, 4).map((category, index) => (
              <div key={category.name} className="flex items-center gap-2">
                <div 
                  className="h-3 w-3 rounded-full" 
                  style={{ backgroundColor: COLORS[index] }}
                />
                <span className="text-xs text-gray-600 dark:text-gray-400">{category.name}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Events */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-1 rounded-xl bg-white dark:bg-gray-800 p-6 shadow-sm ring-1 ring-purple-100 dark:ring-gray-700"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Events</h3>
            <Link to="/events" className="text-sm text-purple-600 dark:text-purple-400 hover:text-purple-700">
              View all
            </Link>
          </div>
          <div className="space-y-4">
            {recentEvents.map((event) => (
              <Link
                key={event.id}
                to={`/events/${event.id}`}
                className="flex items-center gap-4 p-3 rounded-lg hover:bg-purple-50 dark:hover:bg-gray-700 transition-colors group"
              >
                <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white">
                  <CalendarIcon className="h-6 w-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 dark:text-white truncate">{event.title}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {format(new Date(event.start_date), 'MMM dd, yyyy')} • {event.attendee_count} attendees
                  </p>
                </div>
                <ChevronRightIcon className="h-5 w-5 text-gray-400 group-hover:text-purple-600 transition-colors" />
              </Link>
            ))}
          </div>
        </motion.div>

        {/* Recent Projects */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-1 rounded-xl bg-white dark:bg-gray-800 p-6 shadow-sm ring-1 ring-purple-100 dark:ring-gray-700"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Active Projects</h3>
            <Link to="/projects" className="text-sm text-purple-600 dark:text-purple-400 hover:text-purple-700">
              View all
            </Link>
          </div>
          <div className="space-y-4">
            {recentProjects.map((project) => (
              <Link
                key={project.id}
                to={`/projects/${project.id}`}
                className="block p-3 rounded-lg hover:bg-purple-50 dark:hover:bg-gray-700 transition-colors"
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="font-medium text-gray-900 dark:text-white">{project.name}</p>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    project.status === 'active' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                    project.status === 'completed' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                    'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                  }`}>
                    {project.status}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-purple-600 to-pink-600 rounded-full"
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                  <span className="text-xs text-gray-500 dark:text-gray-400">{Math.round(project.progress)}%</span>
                </div>
              </Link>
            ))}
          </div>
        </motion.div>

        {/* Upcoming Meetings & Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-1 rounded-xl bg-white dark:bg-gray-800 p-6 shadow-sm ring-1 ring-purple-100 dark:ring-gray-700"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Upcoming Meetings</h3>
            <Link to="/meetings" className="text-sm text-purple-600 dark:text-purple-400 hover:text-purple-700">
              View all
            </Link>
          </div>
          
          {upcomingMeetings.length > 0 ? (
            <div className="space-y-3 mb-6">
              {upcomingMeetings.map((meeting) => (
                <Link
                  key={meeting.id}
                  to={`/meetings/${meeting.id}`}
                  className="flex items-center gap-3 p-3 rounded-lg bg-purple-50 dark:bg-purple-900/20 hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors"
                >
                  <VideoCameraIcon className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 dark:text-white truncate">{meeting.title}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {format(new Date(meeting.start_time), 'MMM dd, hh:mm a')}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">No upcoming meetings</p>
          )}

          <div className="border-t border-gray-100 dark:border-gray-700 pt-4">
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Recent Activity</h4>
            <div className="space-y-3">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3">
                  <div className="h-8 w-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
                    {activity.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      <span className="font-medium">{activity.user}</span>
                      {' '}{activity.action}{' '}
                      <span className="font-medium text-purple-600 dark:text-purple-400">{activity.target}</span>
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center mt-0.5">
                      <ClockIcon className="mr-1 h-3 w-3" />
                      {activity.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;