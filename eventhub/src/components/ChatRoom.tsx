import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  PaperAirplaneIcon, 
  PaperClipIcon,
  FaceSmileIcon,
  VideoCameraIcon,
  PhoneIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import { useWebSocket } from '../contexts/WebSocketContext';
import { useAuth } from '../contexts/AuthContext';
import FileUpload from './FileUpload';

interface Message {
  id: string;
  user_id: string;
  username: string;
  content: string;
  type: 'text' | 'file' | 'system';
  file_url?: string;
  file_name?: string;
  created_at: string;
}

interface ChatRoomProps {
  roomId: string;
  roomName: string;
  onClose?: () => void;
}

const ChatRoom: React.FC<ChatRoomProps> = ({ roomId, roomName, onClose }) => {
  const { user } = useAuth();
  const { socket, sendMessage, isConnected } = useWebSocket();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showFileUpload, setShowFileUpload] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    if (socket) {
      socket.on('message', (message: Message) => {
        setMessages(prev => [...prev, message]);
        scrollToBottom();
      });

      socket.on('user_typing', (data: { username: string }) => {
        setIsTyping(true);
        if (typingTimeoutRef.current) {
          clearTimeout(typingTimeoutRef.current);
        }
        typingTimeoutRef.current = setTimeout(() => setIsTyping(false), 1000);
      });

      // Load previous messages
      loadMessages();
    }

    return () => {
      if (socket) {
        socket.off('message');
        socket.off('user_typing');
      }
    };
  }, [socket, roomId]);

  const loadMessages = async () => {
    try {
      const response = await fetch(`http://localhost:8080/api/rooms/${roomId}/messages`);
      const data = await response.json();
      setMessages(data);
      scrollToBottom();
    } catch (error) {
      console.error('Failed to load messages:', error);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const message: Message = {
      id: Date.now().toString(),
      user_id: user?.id || '',
      username: user?.full_name || 'Anonymous',
      content: inputMessage,
      type: 'text',
      created_at: new Date().toISOString(),
    };

    sendMessage(roomId, message);
    setInputMessage('');
  };

  const handleTyping = () => {
    if (socket) {
      socket.emit('typing', { roomId, username: user?.full_name });
    }
  };

  const handleFileUpload = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('http://localhost:8080/api/files/upload', {
        method: 'POST',
        body: formData,
      });
      
      const data = await response.json();
      
      const message: Message = {
        id: Date.now().toString(),
        user_id: user?.id || '',
        username: user?.full_name || 'Anonymous',
        content: `Shared a file: ${file.name}`,
        type: 'file',
        file_url: data.url,
        file_name: file.name,
        created_at: new Date().toISOString(),
      };

      sendMessage(roomId, message);
      setShowFileUpload(false);
    } catch (error) {
      console.error('Failed to upload file:', error);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-xl shadow-lg ring-1 ring-purple-100 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white">
        <div className="flex items-center gap-3">
          <div>
            <h3 className="font-semibold">{roomName}</h3>
            <p className="text-xs text-purple-100">
              {isConnected ? 'Connected' : 'Connecting...'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-2 hover:bg-white/20 rounded-lg transition-colors">
            <PhoneIcon className="h-5 w-5" />
          </button>
          <button className="p-2 hover:bg-white/20 rounded-lg transition-colors">
            <VideoCameraIcon className="h-5 w-5" />
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {messages.map((message, index) => (
          <motion.div
            key={message.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className={`flex ${message.user_id === user?.id ? 'justify-end' : 'justify-start'}`}
          >
            {message.type === 'system' ? (
              <div className="text-center text-sm text-gray-500">
                {message.content}
              </div>
            ) : (
              <div className={`flex items-end gap-2 max-w-[70%] ${
                message.user_id === user?.id ? 'flex-row-reverse' : ''
              }`}>
                {message.user_id !== user?.id && (
                  <div className="h-8 w-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
                    {message.username.charAt(0)}
                  </div>
                )}
                
                <div className={`group relative ${
                  message.user_id === user?.id
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
                    : 'bg-white text-gray-900 shadow-sm'
                } rounded-lg px-4 py-2`}>
                  {message.user_id !== user?.id && (
                    <p className="text-xs text-gray-500 mb-1">{message.username}</p>
                  )}
                  
                  {message.type === 'file' ? (
                    <a
                      href={message.file_url}
                      download={message.file_name}
                      className="flex items-center gap-2 hover:underline"
                    >
                      <PaperClipIcon className="h-4 w-4" />
                      <span>{message.file_name}</span>
                    </a>
                  ) : (
                    <p className="text-sm">{message.content}</p>
                  )}
                  
                  <p className={`text-xs mt-1 ${
                    message.user_id === user?.id ? 'text-purple-100' : 'text-gray-400'
                  }`}>
                    {format(new Date(message.created_at), 'hh:mm a')}
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        ))}
        
        <AnimatePresence>
          {isTyping && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2"
            >
              <div className="bg-gray-200 rounded-full px-4 py-2">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></span>
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-purple-100">
        {showFileUpload && (
          <div className="mb-4">
            <FileUpload onUpload={handleFileUpload} />
          </div>
        )}
        
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowFileUpload(!showFileUpload)}
            className="p-2 text-gray-400 hover:text-purple-600 transition-colors"
          >
            <PaperClipIcon className="h-5 w-5" />
          </button>
          
          <button
            type="button"
            className="p-2 text-gray-400 hover:text-purple-600 transition-colors"
          >
            <FaceSmileIcon className="h-5 w-5" />
          </button>
          
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => {
              setInputMessage(e.target.value);
              handleTyping();
            }}
            placeholder="Type a message..."
            className="flex-1 px-4 py-2 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
          
          <button
            type="submit"
            disabled={!inputMessage.trim()}
            className="p-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <PaperAirplaneIcon className="h-5 w-5" />
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatRoom;