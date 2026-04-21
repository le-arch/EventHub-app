import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  HomeIcon, 
  CalendarIcon, 
  FolderIcon, 
  CheckCircleIcon,
  VideoCameraIcon,
  UserIcon,
  Cog6ToothIcon,
  ChartBarIcon,
  BellIcon,
  XMarkIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { useNotifications } from '../contexts/NotificationContext';
import { useAuth } from '../contexts/AuthContext';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: HomeIcon },
  { name: 'Events', href: '/events', icon: CalendarIcon },
  { name: 'Projects', href: '/projects', icon: FolderIcon },
  { name: 'Tasks', href: '/todos', icon: CheckCircleIcon },
  { name: 'Meetings', href: '/meetings', icon: VideoCameraIcon },
  { name: 'Calendar', href: '/calendar', icon: CalendarIcon },
  { name: 'Analytics', href: '/analytics', icon: ChartBarIcon },
  { name: 'Notifications', href: '/notifications', icon: BellIcon },
  { name: 'Profile', href: '/profile', icon: UserIcon },
  { name: 'Settings', href: '/settings', icon: Cog6ToothIcon },
];

const Sidebar: React.FC<SidebarProps> = ({ isOpen, setIsOpen }) => {
  const location = useLocation();
  const { unreadCount } = useNotifications();
  const { user } = useAuth();

  const SidebarContent = () => (
    <>
      <div className="flex items-center justify-between p-4 border-b border-purple-800/50">
        <Link to="/" className="flex items-center space-x-2">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          >
            <SparklesIcon className="h-8 w-8 text-purple-400" />
          </motion.div>
          <span className="text-2xl font-bold bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text text-transparent">
            EventHub
          </span>
        </Link>
        <button
          className="lg:hidden text-gray-400 hover:text-white"
          onClick={() => setIsOpen(false)}
        >
          <XMarkIcon className="h-6 w-6" />
        </button>
      </div>
      
      <div className="p-4">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-semibold">
            {user?.full_name?.charAt(0) || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.full_name}</p>
            <p className="text-xs text-purple-300 truncate">@{user?.username}</p>
          </div>
        </div>
        
        <nav className="space-y-1">
          {navigation.map((item) => (
            <Link
              key={item.name}
              to={item.href}
              className={`
                group flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-lg transition-all
                ${location.pathname === item.href
                  ? 'bg-purple-800 text-white shadow-lg shadow-purple-900/50'
                  : 'text-gray-300 hover:bg-purple-800/50 hover:text-white'
                }
              `}
            >
              <div className="flex items-center gap-3">
                <item.icon className="h-5 w-5" />
                {item.name}
              </div>
              {item.name === 'Notifications' && unreadCount > 0 && (
                <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                  {unreadCount}
                </span>
              )}
            </Link>
          ))}
        </nav>
      </div>
      
      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-purple-800/50">
        <div className="bg-purple-800/30 rounded-lg p-3">
          <p className="text-xs text-purple-200">Storage</p>
          <div className="mt-2 h-1.5 bg-purple-700 rounded-full overflow-hidden">
            <div className="h-full w-2/3 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full"></div>
          </div>
          <p className="text-xs text-purple-300 mt-1">13.5 GB of 20 GB used</p>
        </div>
      </div>
    </>
  );

  return (
    <>
      <div className={`lg:hidden fixed inset-0 z-50 ${isOpen ? '' : 'hidden'}`}>
        <div className="fixed inset-0 bg-gray-900/80 backdrop-blur-sm" onClick={() => setIsOpen(false)} />
        <div className="fixed inset-y-0 left-0 w-72 bg-gradient-to-b from-purple-900 to-purple-950">
          <SidebarContent />
        </div>
      </div>

      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-72">
        <div className="flex flex-col w-full bg-gradient-to-b from-purple-900 to-purple-950 relative">
          <SidebarContent />
        </div>
      </div>
    </>
  );
};

export default Sidebar;