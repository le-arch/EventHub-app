import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  VideoCameraIcon,
  PlusIcon,
  CalendarIcon,
  ClockIcon,
  UsersIcon,
  FunnelIcon,
  MagnifyingGlassIcon
} from '@heroicons/react/24/outline';
import { format, isToday, isTomorrow, isThisWeek } from 'date-fns';
import axios from 'axios';
import toast from 'react-hot-toast';

interface Meeting {
  id: string;
  title: string;
  description: string;
  project_id: string;
  project_name: string;
  host_id: string;
  host_name: string;
  start_time: string;
  end_time: string;
  meeting_link: string;
  attendees_count: number;
  status: 'upcoming' | 'ongoing' | 'completed';
}

const Meetings: React.FC = () => {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [filteredMeetings, setFilteredMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<'all' | 'today' | 'tomorrow' | 'week' | 'upcoming'>('all');

  useEffect(() => {
    fetchMeetings();
  }, []);

  useEffect(() => {
    filterMeetings();
  }, [meetings, searchTerm, filter]);

  const fetchMeetings = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/meetings');
      setMeetings(response.data);
    } catch (error) {
      toast.error('Failed to fetch meetings');
    } finally {
      setLoading(false);
    }
  };

  const filterMeetings = () => {
    let filtered = [...meetings];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(m => 
        m.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply date filter
    switch (filter) {
      case 'today':
        filtered = filtered.filter(m => isToday(new Date(m.start_time)));
        break;
      case 'tomorrow':
        filtered = filtered.filter(m => isTomorrow(new Date(m.start_time)));
        break;
      case 'week':
        filtered = filtered.filter(m => isThisWeek(new Date(m.start_time)));
        break;
      case 'upcoming':
        filtered = filtered.filter(m => m.status === 'upcoming');
        break;
    }

    // Sort by start time
    filtered.sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime());

    setFilteredMeetings(filtered);
  };

  const getMeetingGroups = () => {
    const groups: { [key: string]: Meeting[] } = {
      'Today': [],
      'Tomorrow': [],
      'This Week': [],
      'Later': [],
    };

    filteredMeetings.forEach(meeting => {
      const startDate = new Date(meeting.start_time);
      if (isToday(startDate)) {
        groups['Today'].push(meeting);
      } else if (isTomorrow(startDate)) {
        groups['Tomorrow'].push(meeting);
      } else if (isThisWeek(startDate)) {
        groups['This Week'].push(meeting);
      } else {
        groups['Later'].push(meeting);
      }
    });

    return groups;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            Meetings
          </h1>
          <p className="text-gray-600 mt-1">Schedule and join video meetings</p>
        </div>
        <Link
          to="/meetings/create"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:from-purple-700 hover:to-pink-700 transition-all"
        >
          <PlusIcon className="h-5 w-5" />
          Schedule Meeting
        </Link>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-sm ring-1 ring-purple-100 p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search meetings..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
          </div>
          
          <div className="flex gap-2">
            {(['all', 'today', 'tomorrow', 'week', 'upcoming'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filter === f
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Meetings List */}
      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl shadow-sm ring-1 ring-purple-100 p-6 animate-pulse">
              <div className="h-6 bg-purple-100 rounded w-1/4 mb-4"></div>
              <div className="space-y-3">
                <div className="h-20 bg-purple-50 rounded"></div>
                <div className="h-20 bg-purple-50 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(getMeetingGroups()).map(([group, groupMeetings]) => (
            groupMeetings.length > 0 && (
              <div key={group}>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">{group}</h2>
                <div className="space-y-3">
                  {groupMeetings.map((meeting) => (
                    <motion.div
                      key={meeting.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white rounded-xl shadow-sm ring-1 ring-purple-100 p-6 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex gap-4">
                          <div className={`p-3 rounded-lg ${
                            meeting.status === 'ongoing' 
                              ? 'bg-green-100' 
                              : meeting.status === 'completed'
                              ? 'bg-gray-100'
                              : 'bg-purple-100'
                          }`}>
                            <VideoCameraIcon className={`h-6 w-6 ${
                              meeting.status === 'ongoing'
                                ? 'text-green-600'
                                : meeting.status === 'completed'
                                ? 'text-gray-600'
                                : 'text-purple-600'
                            }`} />
                          </div>
                          
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">
                              {meeting.title}
                            </h3>
                            <p className="text-sm text-gray-600 mt-1">
                              {meeting.description}
                            </p>
                            
                            <div className="flex flex-wrap gap-4 mt-3">
                              <div className="flex items-center text-sm text-gray-500">
                                <CalendarIcon className="h-4 w-4 mr-1" />
                                {format(new Date(meeting.start_time), 'EEEE, MMMM dd, yyyy')}
                              </div>
                              <div className="flex items-center text-sm text-gray-500">
                                <ClockIcon className="h-4 w-4 mr-1" />
                                {format(new Date(meeting.start_time), 'hh:mm a')} - {format(new Date(meeting.end_time), 'hh:mm a')}
                              </div>
                              <div className="flex items-center text-sm text-gray-500">
                                <UsersIcon className="h-4 w-4 mr-1" />
                                {meeting.attendees_count} attendees
                              </div>
                            </div>
                            
                            <div className="mt-2 text-sm text-gray-500">
                              Hosted by {meeting.host_name} • Project: {meeting.project_name}
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                            meeting.status === 'ongoing'
                              ? 'bg-green-100 text-green-700'
                              : meeting.status === 'completed'
                              ? 'bg-gray-100 text-gray-700'
                              : 'bg-yellow-100 text-yellow-700'
                          }`}>
                            {meeting.status}
                          </span>
                          
                          {meeting.status !== 'completed' && (
                            <Link
                              to={`/meetings/${meeting.id}`}
                              className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all text-sm font-medium"
                            >
                              {meeting.status === 'ongoing' ? 'Join Now' : 'View Details'}
                            </Link>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )
          ))}
        </div>
      )}
    </div>
  );
};

export default Meetings;