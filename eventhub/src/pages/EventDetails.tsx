import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CalendarIcon,
  MapPinIcon,
  UsersIcon,
  ClockIcon,
  UserIcon,
  ShareIcon,
  PencilIcon,
  TrashIcon,
  ArrowLeftIcon,
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import { eventsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

interface EventDetails {
  id: string;
  title: string;
  description: string;
  category: string;
  start_date: string;
  end_date: string;
  location: string;
  organizer_id: string;
  organizer_name: string;
  organizer_avatar: string;
  organizer_bio: string;
  organizer_email: string;
  max_attendees: number;
  attendee_count: number;
  image_url: string;
  is_attending: boolean;
  attendees: Array<{
    id: string;
    full_name: string;
    avatar: string;
  }>;
  created_at: string;
}

const EventDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [event, setEvent] = useState<EventDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    fetchEventDetails();
  }, [id]);

  const fetchEventDetails = async () => {
    try {
      const response = await eventsAPI.getEvent(id!);
      setEvent(response.data);
    } catch (error) {
      toast.error('Failed to load event details');
      navigate('/events');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinEvent = async () => {
    if (!event) return;
    
    setJoining(true);
    try {
      if (event.is_attending) {
        await eventsAPI.leaveEvent(event.id);
        toast.success('You have left the event');
      } else {
        await eventsAPI.joinEvent(event.id);
        toast.success('Successfully joined the event!');
      }
      fetchEventDetails();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to update attendance');
    } finally {
      setJoining(false);
    }
  };

  const handleDeleteEvent = async () => {
    if (!event) return;
    
    if (!confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
      return;
    }
    
    try {
      await eventsAPI.deleteEvent(event.id);
      toast.success('Event deleted successfully');
      navigate('/events');
    } catch (error) {
      toast.error('Failed to delete event');
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Event link copied to clipboard!');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (!event) return null;

  const isOrganizer = user?.id === event.organizer_id;
  const isEventFull = event.max_attendees > 0 && event.attendee_count >= event.max_attendees;
  const isEventPast = new Date(event.end_date) < new Date();

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Back button */}
      <button
        onClick={() => navigate('/events')}
        className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
      >
        <ArrowLeftIcon className="h-5 w-5" />
        Back to Events
      </button>

      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative h-64 md:h-80 rounded-2xl overflow-hidden"
      >
        <img
          src={event.image_url || 'https://via.placeholder.com/1200x400?text=Event'}
          alt={event.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        <div className="absolute top-4 right-4 flex gap-2">
          <button
            onClick={handleShare}
            className="p-2 bg-white/20 backdrop-blur-sm rounded-lg hover:bg-white/30 transition-colors"
          >
            <ShareIcon className="h-5 w-5 text-white" />
          </button>
          {isOrganizer && (
            <>
              <Link
                to={`/events/${event.id}/edit`}
                className="p-2 bg-white/20 backdrop-blur-sm rounded-lg hover:bg-white/30 transition-colors"
              >
                <PencilIcon className="h-5 w-5 text-white" />
              </Link>
              <button
                onClick={handleDeleteEvent}
                className="p-2 bg-red-500/20 backdrop-blur-sm rounded-lg hover:bg-red-500/30 transition-colors"
              >
                <TrashIcon className="h-5 w-5 text-white" />
              </button>
            </>
          )}
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
          <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-sm font-medium mb-3">
            {event.category}
          </span>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">{event.title}</h1>
          <p className="text-white/80">{event.description}</p>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Event Details */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm ring-1 ring-purple-100 dark:ring-gray-700"
          >
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Event Details</h2>
            
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <CalendarIcon className="h-5 w-5 text-purple-500 mt-0.5" />
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">Date & Time</p>
                  <p className="text-gray-600 dark:text-gray-400">
                    {format(new Date(event.start_date), 'EEEE, MMMM d, yyyy')}
                  </p>
                  <p className="text-gray-600 dark:text-gray-400">
                    {format(new Date(event.start_date), 'hh:mm a')} - {format(new Date(event.end_date), 'hh:mm a')}
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <MapPinIcon className="h-5 w-5 text-purple-500 mt-0.5" />
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">Location</p>
                  <p className="text-gray-600 dark:text-gray-400">{event.location}</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <UsersIcon className="h-5 w-5 text-purple-500 mt-0.5" />
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">Capacity</p>
                  <p className="text-gray-600 dark:text-gray-400">
                    {event.attendee_count} / {event.max_attendees || '∞'} attendees
                  </p>
                  <div className="mt-2 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden w-48">
                    <div 
                      className="h-full bg-gradient-to-r from-purple-600 to-pink-600 rounded-full"
                      style={{ 
                        width: event.max_attendees > 0 
                          ? `${(event.attendee_count / event.max_attendees) * 100}%` 
                          : '0%' 
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Organizer Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm ring-1 ring-purple-100 dark:ring-gray-700"
          >
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Organizer</h2>
            <div className="flex items-start gap-4">
              <div className="h-16 w-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-xl font-semibold">
                {event.organizer_avatar ? (
                  <img src={event.organizer_avatar} alt={event.organizer_name} className="h-full w-full rounded-full object-cover" />
                ) : (
                  event.organizer_name.charAt(0)
                )}
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 dark:text-white">{event.organizer_name}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{event.organizer_email}</p>
                <p className="text-gray-600 dark:text-gray-400 mt-2">{event.organizer_bio || 'No bio available'}</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Join Button */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm ring-1 ring-purple-100 dark:ring-gray-700"
          >
            {!isEventPast ? (
              <>
                {event.is_attending ? (
                  <div className="text-center">
                    <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-green-100 dark:bg-green-900/30 mb-3">
                      <CheckIcon className="h-6 w-6 text-green-600 dark:text-green-400" />
                    </div>
                    <p className="font-medium text-gray-900 dark:text-white mb-1">You're attending!</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                      You have successfully registered for this event
                    </p>
                    <button
                      onClick={handleJoinEvent}
                      disabled={joining}
                      className="w-full py-2 px-4 border border-red-300 dark:border-red-700 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors disabled:opacity-50"
                    >
                      {joining ? 'Processing...' : 'Cancel Registration'}
                    </button>
                  </div>
                ) : (
                  <div className="text-center">
                    <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-purple-100 dark:bg-purple-900/30 mb-3">
                      <CalendarIcon className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                    </div>
                    <p className="font-medium text-gray-900 dark:text-white mb-1">
                      {isEventFull ? 'Event is Full' : 'Join this Event'}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                      {isEventFull 
                        ? 'This event has reached maximum capacity' 
                        : `${event.max_attendees - event.attendee_count} spots remaining`
                      }
                    </p>
                    <button
                      onClick={handleJoinEvent}
                      disabled={joining || isEventFull}
                      className="w-full py-2 px-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {joining ? 'Processing...' : 'Register for Event'}
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center">
                <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-gray-100 dark:bg-gray-700 mb-3">
                  <ClockIcon className="h-6 w-6 text-gray-500 dark:text-gray-400" />
                </div>
                <p className="font-medium text-gray-900 dark:text-white mb-1">Event Ended</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  This event has already taken place
                </p>
              </div>
            )}
          </motion.div>

          {/* Attendees */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm ring-1 ring-purple-100 dark:ring-gray-700"
          >
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
              Attendees ({event.attendee_count})
            </h3>
            
            {event.attendees.length > 0 ? (
              <div className="space-y-3">
                {event.attendees.map((attendee) => (
                  <div key={attendee.id} className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-sm font-semibold">
                      {attendee.avatar ? (
                        <img src={attendee.avatar} alt={attendee.full_name} className="h-full w-full rounded-full object-cover" />
                      ) : (
                        attendee.full_name.charAt(0)
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">{attendee.full_name}</p>
                      {attendee.id === event.organizer_id && (
                        <span className="text-xs text-purple-600 dark:text-purple-400">Organizer</span>
                      )}
                    </div>
                  </div>
                ))}
                {event.attendee_count > 10 && (
                  <p className="text-sm text-gray-500 dark:text-gray-400 text-center pt-2">
                    +{event.attendee_count - 10} more attendees
                  </p>
                )}
              </div>
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                No attendees yet. Be the first to join!
              </p>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

// Helper component for check icon
const CheckIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
  </svg>
);

export default EventDetails;