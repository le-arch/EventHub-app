import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { Socket } from 'socket.io-client';
import websocketService from '../services/websocket';
import { useAuth } from './AuthContext';
import type { Message } from '../types';

interface WebSocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  sendMessage: (roomId: string, content: string, type?: string, fileData?: any) => void;
  sendTyping: (roomId: string) => void;
  joinRoom: (roomId: string) => void;
  leaveRoom: (roomId: string) => void;
  onMessage: (roomId: string, handler: (message: Message) => void) => void;
  offMessage: (roomId: string, handler: (message: Message) => void) => void;
  onTyping: (roomId: string, handler: (data: TypingData) => void) => void;
  offTyping: (roomId: string, handler: (data: TypingData) => void) => void;
  onUserJoined: (roomId: string, handler: (data: UserJoinedData) => void) => void;
  offUserJoined: (roomId: string, handler: (data: UserJoinedData) => void) => void;
  onUserLeft: (roomId: string, handler: (data: UserLeftData) => void) => void;
  offUserLeft: (roomId: string, handler: (data: UserLeftData) => void) => void;
  reconnect: () => void;
  disconnect: () => void;
}

interface TypingData {
  roomId: string;
  userId: string;
  username: string;
}

interface UserJoinedData {
  roomId: string;
  userId: string;
  username: string;
  timestamp: string;
}

interface UserLeftData {
  roomId: string;
  userId: string;
  username: string;
  timestamp: string;
}

interface ConnectionStatus {
  isConnected: boolean;
  isReconnecting: boolean;
  reconnectAttempts: number;
}

const WebSocketContext = createContext<WebSocketContextType | undefined>(undefined);

export const useWebSocket = () => {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error('useWebSocket must be used within WebSocketProvider');
  }
  return context;
};

export const WebSocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>({
    isConnected: false,
    isReconnecting: false,
    reconnectAttempts: 0,
  });
  
  const messageHandlers = useRef<Map<string, Set<Function>>>(new Map());
  const typingHandlers = useRef<Map<string, Set<Function>>>(new Map());
  const userJoinedHandlers = useRef<Map<string, Set<Function>>>(new Map());
  const userLeftHandlers = useRef<Map<string, Set<Function>>>(new Map());
  const pendingMessages = useRef<Array<{ roomId: string; content: string; type: string }>>([]);

  // Initialize WebSocket connection
  useEffect(() => {
    if (!user) {
      disconnect();
      return;
    }

    connect();

    return () => {
      disconnect();
    };
  }, [user]);

  const connect = useCallback(() => {
    if (!user) return;

    try {
      const newSocket = websocketService.connect(user.id, user.full_name);
      
      newSocket.on('connect', handleConnect);
      newSocket.on('disconnect', handleDisconnect);
      newSocket.on('connect_error', handleConnectError);
      newSocket.on('reconnect', handleReconnect);
      newSocket.on('reconnect_attempt', handleReconnectAttempt);
      newSocket.on('message', handleIncomingMessage);
      newSocket.on('user_typing', handleTypingEvent);
      newSocket.on('user_joined', handleUserJoined);
      newSocket.on('user_left', handleUserLeft);
      newSocket.on('error', handleError);
      
      setSocket(newSocket);
    } catch (error) {
      console.error('Failed to establish WebSocket connection:', error);
    }
  }, [user]);

  const disconnect = useCallback(() => {
    if (socket) {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('message');
      socket.off('user_typing');
      socket.off('user_joined');
      socket.off('user_left');
    }
    websocketService.disconnect();
    setSocket(null);
    setIsConnected(false);
    setConnectionStatus({
      isConnected: false,
      isReconnecting: false,
      reconnectAttempts: 0,
    });
  }, [socket]);

  const reconnect = useCallback(() => {
    disconnect();
    connect();
  }, [connect, disconnect]);

  // Connection event handlers
  const handleConnect = () => {
    console.log('✅ WebSocket connected');
    setIsConnected(true);
    setConnectionStatus(prev => ({
      ...prev,
      isConnected: true,
      isReconnecting: false,
      reconnectAttempts: 0,
    }));

    // Send any pending messages
    if (pendingMessages.current.length > 0) {
      pendingMessages.current.forEach(({ roomId, content, type }) => {
        sendMessage(roomId, content, type);
      });
      pendingMessages.current = [];
    }
  };

  const handleDisconnect = (reason: string) => {
    console.log(`❌ WebSocket disconnected: ${reason}`);
    setIsConnected(false);
    setConnectionStatus(prev => ({
      ...prev,
      isConnected: false,
      isReconnecting: reason === 'io server disconnect' ? false : prev.isReconnecting,
    }));
  };

  const handleConnectError = (error: Error) => {
    console.error('WebSocket connection error:', error);
    setConnectionStatus(prev => ({
      ...prev,
      isReconnecting: true,
    }));
  };

  const handleReconnect = (attemptNumber: number) => {
    console.log(`🔄 WebSocket reconnected after ${attemptNumber} attempts`);
    setIsConnected(true);
    setConnectionStatus({
      isConnected: true,
      isReconnecting: false,
      reconnectAttempts: 0,
    });
  };

  const handleReconnectAttempt = (attemptNumber: number) => {
    setConnectionStatus(prev => ({
      ...prev,
      reconnectAttempts: attemptNumber,
    }));
  };

  const handleError = (error: Error) => {
    console.error('WebSocket error:', error);
  };

  // Message handlers
  const handleIncomingMessage = (message: Message) => {
    const handlers = messageHandlers.current.get(message.room_id);
    if (handlers) {
      handlers.forEach(handler => {
        try {
          handler(message);
        } catch (error) {
          console.error('Error in message handler:', error);
        }
      });
    }
  };

  const handleTypingEvent = (data: TypingData) => {
    const handlers = typingHandlers.current.get(data.roomId);
    if (handlers) {
      handlers.forEach(handler => {
        try {
          handler(data);
        } catch (error) {
          console.error('Error in typing handler:', error);
        }
      });
    }
  };

  const handleUserJoined = (data: UserJoinedData) => {
    const handlers = userJoinedHandlers.current.get(data.roomId);
    if (handlers) {
      handlers.forEach(handler => {
        try {
          handler(data);
        } catch (error) {
          console.error('Error in user joined handler:', error);
        }
      });
    }
  };

  const handleUserLeft = (data: UserLeftData) => {
    const handlers = userLeftHandlers.current.get(data.roomId);
    if (handlers) {
      handlers.forEach(handler => {
        try {
          handler(data);
        } catch (error) {
          console.error('Error in user left handler:', error);
        }
      });
    }
  };

  // Public methods
  const sendMessage = (roomId: string, content: string, type: string = 'text', fileData?: any) => {
    if (!socket || !isConnected) {
      // Store message for later
      pendingMessages.current.push({ roomId, content, type });
      console.warn('WebSocket not connected, message queued');
      return;
    }

    const message = {
      roomId,
      content,
      type,
      ...(fileData && { fileData }),
    };

    socket.emit('message', message);
  };

  const sendTyping = (roomId: string) => {
    if (!socket || !isConnected) return;
    socket.emit('typing', { roomId });
  };

  const joinRoom = (roomId: string) => {
    if (!socket || !isConnected) return;
    socket.emit('join_room', roomId);
    console.log(`Joined room: ${roomId}`);
  };

  const leaveRoom = (roomId: string) => {
    if (!socket || !isConnected) return;
    socket.emit('leave_room', roomId);
    console.log(`Left room: ${roomId}`);
    
    // Clean up handlers for this room
    messageHandlers.current.delete(roomId);
    typingHandlers.current.delete(roomId);
    userJoinedHandlers.current.delete(roomId);
    userLeftHandlers.current.delete(roomId);
  };

  // Handler registration methods
  const onMessage = (roomId: string, handler: (message: Message) => void) => {
    if (!messageHandlers.current.has(roomId)) {
      messageHandlers.current.set(roomId, new Set());
    }
    messageHandlers.current.get(roomId)!.add(handler);
  };

  const offMessage = (roomId: string, handler: (message: Message) => void) => {
    const handlers = messageHandlers.current.get(roomId);
    if (handlers) {
      handlers.delete(handler);
      if (handlers.size === 0) {
        messageHandlers.current.delete(roomId);
      }
    }
  };

  const onTyping = (roomId: string, handler: (data: TypingData) => void) => {
    if (!typingHandlers.current.has(roomId)) {
      typingHandlers.current.set(roomId, new Set());
    }
    typingHandlers.current.get(roomId)!.add(handler);
  };

  const offTyping = (roomId: string, handler: (data: TypingData) => void) => {
    const handlers = typingHandlers.current.get(roomId);
    if (handlers) {
      handlers.delete(handler);
      if (handlers.size === 0) {
        typingHandlers.current.delete(roomId);
      }
    }
  };

  const onUserJoined = (roomId: string, handler: (data: UserJoinedData) => void) => {
    if (!userJoinedHandlers.current.has(roomId)) {
      userJoinedHandlers.current.set(roomId, new Set());
    }
    userJoinedHandlers.current.get(roomId)!.add(handler);
  };

  const offUserJoined = (roomId: string, handler: (data: UserJoinedData) => void) => {
    const handlers = userJoinedHandlers.current.get(roomId);
    if (handlers) {
      handlers.delete(handler);
      if (handlers.size === 0) {
        userJoinedHandlers.current.delete(roomId);
      }
    }
  };

  const onUserLeft = (roomId: string, handler: (data: UserLeftData) => void) => {
    if (!userLeftHandlers.current.has(roomId)) {
      userLeftHandlers.current.set(roomId, new Set());
    }
    userLeftHandlers.current.get(roomId)!.add(handler);
  };

  const offUserLeft = (roomId: string, handler: (data: UserLeftData) => void) => {
    const handlers = userLeftHandlers.current.get(roomId);
    if (handlers) {
      handlers.delete(handler);
      if (handlers.size === 0) {
        userLeftHandlers.current.delete(roomId);
      }
    }
  };

  const value: WebSocketContextType = {
    socket,
    isConnected,
    sendMessage,
    sendTyping,
    joinRoom,
    leaveRoom,
    onMessage,
    offMessage,
    onTyping,
    offTyping,
    onUserJoined,
    offUserJoined,
    onUserLeft,
    offUserLeft,
    reconnect,
    disconnect,
  };

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
};

// Export connection status hook
export const useConnectionStatus = () => {
  const { isConnected } = useWebSocket();
  return { isConnected };
};

// Export room-specific hooks for easier usage
export const useRoom = (roomId: string) => {
  const { 
    sendMessage, 
    sendTyping, 
    joinRoom, 
    leaveRoom,
    onMessage,
    offMessage,
    onTyping,
    offTyping,
    onUserJoined,
    offUserJoined,
    onUserLeft,
    offUserLeft,
  } = useWebSocket();

  useEffect(() => {
    joinRoom(roomId);
    return () => {
      leaveRoom(roomId);
    };
  }, [roomId, joinRoom, leaveRoom]);

  return {
    sendMessage: (content: string, type?: string, fileData?: any) => 
      sendMessage(roomId, content, type, fileData),
    sendTyping: () => sendTyping(roomId),
    onMessage: (handler: (message: Message) => void) => onMessage(roomId, handler),
    offMessage: (handler: (message: Message) => void) => offMessage(roomId, handler),
    onTyping: (handler: (data: TypingData) => void) => onTyping(roomId, handler),
    offTyping: (handler: (data: TypingData) => void) => offTyping(roomId, handler),
    onUserJoined: (handler: (data: UserJoinedData) => void) => onUserJoined(roomId, handler),
    offUserJoined: (handler: (data: UserJoinedData) => void) => offUserJoined(roomId, handler),
    onUserLeft: (handler: (data: UserLeftData) => void) => onUserLeft(roomId, handler),
    offUserLeft: (handler: (data: UserLeftData) => void) => offUserLeft(roomId, handler),
  };
};