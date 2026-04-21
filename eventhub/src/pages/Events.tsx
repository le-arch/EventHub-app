import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  MagnifyingGlassIcon, 
  FunnelIcon,
  MapPinIcon,
  CalendarIcon,
  UsersIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import axios from 'axios';
import toast from 'react-hot-toast';

interface Event {
  id: string;
  title: string;
  description: string;
  category: string;
  start_date: string;
  end_date: string;
  location: string;
  image_url: string;
  organizer_name: string;
  organizer_avatar: string;
  attendee_count: number;
  max_attendees: number;
}

const categories = [
  'All',
  'Technology',
  'Business',
  'Design',
  'Marketing',
  'Education',
  'Entertainment',
  'Sports',
  'Health',
  'Other'
];

const Events: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showFilters, setShowFilters] = useState(false);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [pagination, setPagination] = useState({
    current_page: 1,
    total_pages: 1,
    total_items: 0
  });

  useEffect(() => {
    fetchEvents();
  }, [selectedCategory, searchTerm, dateRange, pagination.current_page]);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const params: any = {
        page: pagination.current_page,
        limit: 12,
      };
      
      if (selectedCategory !== 'All') {
        params.category = selectedCategory.toLowerCase();
      }
      
      if (searchTerm) {
        params.search = searchTerm;
      }
      
      if (dateRange.start) {
        params.start_date = dateRange.start;
      }
      
      if (dateRange.end) {
        params.end_date = dateRange.end;
      }

      const response = await axios.get('http://localhost:8080/api/events', { params });
      setEvents(response.data.events);
      setPagination(response.data.pagination);
    } catch (error) {
      toast.error('Failed to fetch events');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchEvents();
  };

  const handleJoinEvent = async (eventId: string) => {
    try {
      await axios.post(`http://localhost:8080/api/events/${eventId}/join`);
      toast.success('Successfully joined event!');
      fetchEvents();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to join event');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            Explore Events
          </h1>
          <p className="text-gray-600 mt-1">Discover and join amazing events</p>
        </div>
        <Link
          to="/events/create"
          className="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:from-purple-700 hover:to-pink-700 transition-all duration-200"
        >
          Create Event
        </Link>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-sm ring-1 ring-purple-100 p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <form onSubmit={handleSearch} className="flex-1">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search events..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
          </form>
          
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="inline-flex items-center gap-2 px-4 py-2 border border-purple-200 rounded-lg text-gray-700 hover:bg-purple-50 transition-colors"
          >
            <FunnelIcon className="h-5 w-5" />
            Filters
          </button>
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 pt-4 border-t border-purple-100"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3 py-2 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Start Date
                </label>
                <input
                  type="date"
                  value={dateRange.start}
                  onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                  className="w-full px-3 py-2 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  End Date
                </label>
                <input
                  type="date"
                  value={dateRange.end}
                  onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                  className="w-full px-3 py-2 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>
            
            <div className="mt-4 flex gap-2">
              <button
                onClick={fetchEvents}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                Apply Filters
              </button>
              <button
                onClick={() => {
                  setSelectedCategory('All');
                  setDateRange({ start: '', end: '' });
                  setSearchTerm('');
                }}
                className="px-4 py-2 border border-purple-200 text-gray-700 rounded-lg hover:bg-purple-50 transition-colors"
              >
                Clear
              </button>
            </div>
          </motion.div>
        )}
      </div>

      {/* Events Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl shadow-sm ring-1 ring-purple-100 p-4 animate-pulse">
              <div className="h-48 bg-purple-100 rounded-lg mb-4"></div>
              <div className="h-6 bg-purple-100 rounded w-3/4 mb-2"></div>
              <div className="h-4 bg-purple-50 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event, index) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="group bg-white rounded-xl shadow-sm ring-1 ring-purple-100 overflow-hidden hover:shadow-lg transition-all duration-300"
              >
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={event.image_url || 'https://via.placeholder.com/400x200?text=Event'}
                    alt={event.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 right-3">
                    <span className="inline-flex items-center rounded-full bg-white/90 backdrop-blur-sm px-3 py-1 text-xs font-medium text-purple-700 shadow-sm">
                      {event.category}
                    </span>
                  </div>
                </div>
                
                <div className="p-5">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-1">
                    {event.title}
                  </h3>
                  
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                    {event.description}
                  </p>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm text-gray-500">
                      <CalendarIcon className="h-4 w-4 mr-2 text-purple-500" />
                      {format(new Date(event.start_date), 'MMM dd, yyyy • hh:mm a')}
                    </div>
                    
                    <div className="flex items-center text-sm text-gray-500">
                      <MapPinIcon className="h-4 w-4 mr-2 text-purple-500" />
                      {event.location}
                    </div>
                    
                    <div className="flex items-center text-sm text-gray-500">
                      <UsersIcon className="h-4 w-4 mr-2 text-purple-500" />
                      {event.attendee_count} / {event.max_attendees || '∞'} attendees
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="h-8 w-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-sm font-semibold">
                        {event.organizer_name.charAt(0)}
                      </div>
                      <span className="ml-2 text-sm text-gray-600">{event.organizer_name}</span>
                    </div>
                    
                    <div className="flex gap-2">
                      <Link
                        to={`/events/${event.id}`}
                        className="px-3 py-1 text-sm text-purple-600 hover:text-purple-700 font-medium"
                      >
                        Details
                      </Link>
                      <button
                        onClick={() => handleJoinEvent(event.id)}
                        className="px-3 py-1 text-sm bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all"
                      >
                        Join
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Pagination */}
          {pagination.total_pages > 1 && (
            <div className="flex justify-center mt-8">
              <nav className="flex items-center gap-2">
                <button
                  onClick={() => setPagination({ ...pagination, current_page: pagination.current_page - 1 })}
                  disabled={pagination.current_page === 1}
                  className="px-3 py-2 border border-purple-200 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-purple-50"
                >
                  Previous
                </button>
                
                {[...Array(pagination.total_pages)].map((_, i) => (
                  <button
                    key={i + 1}
                    onClick={() => setPagination({ ...pagination, current_page: i + 1 })}
                    className={`px-3 py-2 rounded-lg text-sm ${
                      pagination.current_page === i + 1
                        ? 'bg-purple-600 text-white'
                        : 'border border-purple-200 hover:bg-purple-50'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
                
                <button
                  onClick={() => setPagination({ ...pagination, current_page: pagination.current_page + 1 })}
                  disabled={pagination.current_page === pagination.total_pages}
                  className="px-3 py-2 border border-purple-200 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-purple-50"
                >
                  Next
                </button>
              </nav>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Events;