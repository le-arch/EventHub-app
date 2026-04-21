import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  VideoCameraIcon,
  MicrophoneIcon,
  PhoneXMarkIcon,
  UserGroupIcon,
  ChatBubbleLeftRightIcon,
  XMarkIcon,
  PaperAirplaneIcon,
  PaperClipIcon,
  ShareIcon,
  ArrowLeftIcon,
} from '@heroicons/react/24/outline';
import { meetingsAPI } from '../services/api';
import { useWebSocket } from '../contexts/WebSocketContext';
import { useAuth } from '../contexts/AuthContext';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

interface Meeting {
  id: string;
  title: string;
  description: string;
  start_time: string;
  end_time: string;
  meeting_link: string;
  host_id: string;
  host_name: string;
  status: string;
}

interface Message {
  id: string;
  user_id: string;
  username: string;
  content: string;
  type: string;
  created_at: string;
}

const MeetingRoom: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket, isConnected, sendMessage, joinRoom, leaveRoom, onMessage } = useWebSocket();
  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [showChat, setShowChat] = useState(true);
  const [micEnabled, setMicEnabled] = useState(true);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    fetchMeetingDetails();
    
    if (id) {
      joinRoom(`meeting:${id}`);
    }

    return () => {
      if (id) {
        leaveRoom(`meeting:${id}`);
      }
    };
  }, [id]);

  useEffect(() => {
    if (!id) return;

    const handleNewMessage = (message: Message) => {
      if (message.room_id === `meeting:${id}`) {
        setMessages(prev => [...prev, message]);
        scrollToBottom();
      }
    };

    onMessage(`meeting:${id}`, handleNewMessage);

    return () => {
      // Cleanup handled by context
    };
  }, [id, onMessage]);

  useEffect(() => {
    // Initialize video stream
    if (videoEnabled) {
      navigator.mediaDevices?.getUserMedia({ video: true, audio: micEnabled })
        .then(stream => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        })
        .catch(err => {
          console.error('Failed to get media stream:', err);
        });
    }
  }, [videoEnabled, micEnabled]);

  const fetchMeetingDetails = async () => {
    try {
      const [meetingRes, messagesRes] = await Promise.all([
        meetingsAPI.getMeeting(id!),
        meetingsAPI.getMessages(id!),
      ]);
      setMeeting(meetingRes.data);
      setMessages(messagesRes.data);
    } catch (error) {
      toast.error('Failed to load meeting');
      navigate('/meetings');
    } finally {
      setLoading(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || !id) return;

    sendMessage(`meeting:${id}`, inputMessage);
    setInputMessage('');
  };

  const handleLeaveMeeting = () => {
    if (confirm('Are you sure you want to leave the meeting?')) {
      navigate('/meetings');
    }
  };

  const toggleMic = () => setMicEnabled(!micEnabled);
  const toggleVideo = () => setVideoEnabled(!videoEnabled);

  if (loading || !meeting) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  const isHost = user?.id === meeting.host_id;

  return (
    <div className="fixed inset-0 bg-gray-900 flex flex-col">
      {/* Meeting Header */}
      <div className="bg-gray-800 text-white px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/meetings')}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <ArrowLeftIcon className="h-5 w-5" />
          </button>
          <div>
            <h2 className="font-semibold">{meeting.title}</h2>
            <p className="text-sm text-gray-400">
              {format(new Date(meeting.start_time), 'hh:mm a')} - Hosted by {meeting.host_name}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button className="p-2 hover:bg-gray-700 rounded-lg transition-colors">
            <UserGroupIcon className="h-5 w-5" />
          </button>
          <button
            onClick={() => setShowChat(!showChat)}
            className={`p-2 rounded-lg transition-colors ${showChat ? 'bg-purple-600' : 'hover:bg-gray-700'}`}
          >
            <ChatBubbleLeftRightIcon className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Video Grid */}
        <div className={`flex-1 p-4 ${showChat ? '' : 'w-full'}`}>
          <div className="grid grid-cols-2 gap-4 h-full">
            <div className="bg-gray-800 rounded-xl overflow-hidden relative">
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-3 left-3 bg-black/50 backdrop-blur-sm px-3 py-1 rounded-lg text-white text-sm">
                You {isHost && '(Host)'}
              </div>
            </div>
            
            <div className="bg-gray-800 rounded-xl overflow-hidden relative flex items-center justify-center">
              <div className="text-center text-gray-400">
                <UserGroupIcon className="h-16 w-16 mx-auto mb-2 opacity-50" />
                <p>Waiting for others to join...</p>
              </div>
            </div>
          </div>
        </div>

        {/* Chat Sidebar */}
        {showChat && (
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: 360 }}
            className="w-96 bg-gray-800 border-l border-gray-700 flex flex-col"
          >
            <div className="p-4 border-b border-gray-700">
              <h3 className="font-semibold text-white">Meeting Chat</h3>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((message, index) => (
                <div
                  key={message.id}
                  className={`flex ${message.user_id === user?.id ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[80%] ${message.user_id === user?.id ? 'order-2' : ''}`}>
                    {message.user_id !== user?.id && (
                      <p className="text-xs text-gray-400 mb-1">{message.username}</p>
                    )}
                    <div className={`rounded-lg px-3 py-2 ${
                      message.user_id === user?.id
                        ? 'bg-purple-600 text-white'
                        : 'bg-gray-700 text-gray-200'
                    }`}>
                      <p className="text-sm">{message.content}</p>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {format(new Date(message.created_at), 'hh:mm a')}
                    </p>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
            
            <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-700">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="p-2 text-gray-400 hover:text-white transition-colors"
                >
                  <PaperClipIcon className="h-5 w-5" />
                </button>
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <button
                  type="submit"
                  disabled={!inputMessage.trim()}
                  className="p-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <PaperAirplaneIcon className="h-5 w-5" />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </div>

      {/* Control Bar */}
      <div className="bg-gray-800 text-white px-4 py-4 flex items-center justify-center gap-4">
        <button
          onClick={toggleMic}
          className={`p-4 rounded-full transition-colors ${
            micEnabled ? 'bg-gray-700 hover:bg-gray-600' : 'bg-red-600 hover:bg-red-700'
          }`}
        >
          <MicrophoneIcon className="h-6 w-6" />
        </button>
        
        <button
          onClick={toggleVideo}
          className={`p-4 rounded-full transition-colors ${
            videoEnabled ? 'bg-gray-700 hover:bg-gray-600' : 'bg-red-600 hover:bg-red-700'
          }`}
        >
          <VideoCameraIcon className="h-6 w-6" />
        </button>
        
        <button className="p-4 bg-gray-700 rounded-full hover:bg-gray-600 transition-colors">
          <ShareIcon className="h-6 w-6" />
        </button>
        
        <button
          onClick={handleLeaveMeeting}
          className="p-4 bg-red-600 rounded-full hover:bg-red-700 transition-colors"
        >
          <PhoneXMarkIcon className="h-6 w-6" />
        </button>
      </div>
    </div>
  );
};

export default MeetingRoom;