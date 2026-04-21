import { io, Socket } from 'socket.io-client';

class WebSocketService {
  private socket: Socket | null = null;
  private messageHandlers: Map<string, Set<Function>> = new Map();
  private typingHandlers: Map<string, Set<Function>> = new Map();
  private notificationHandlers: Set<Function> = new Set();

  connect(userId: string, username: string): Socket {
    if (this.socket?.connected) {
      return this.socket;
    }

    this.socket = io(import.meta.env.VITE_WS_URL || 'ws://localhost:8080', {
      query: { userId, username },
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    this.socket.on('connect', () => {
      console.log('WebSocket connected');
    });

    this.socket.on('disconnect', () => {
      console.log('WebSocket disconnected');
    });

    this.socket.on('message', (data) => {
      const handlers = this.messageHandlers.get(data.room_id);
      if (handlers) {
        handlers.forEach(handler => handler(data));
      }
    });

    this.socket.on('user_typing', (data) => {
      const handlers = this.typingHandlers.get(data.roomId);
      if (handlers) {
        handlers.forEach(handler => handler(data));
      }
    });

    this.socket.on('notification', (data) => {
      this.notificationHandlers.forEach(handler => handler(data));
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  getSocket(): Socket | null {
    return this.socket;
  }

  joinRoom(roomId: string) {
    if (this.socket) {
      this.socket.emit('join_room', roomId);
    }
  }

  leaveRoom(roomId: string) {
    if (this.socket) {
      this.socket.emit('leave_room', roomId);
    }
  }

  sendMessage(roomId: string, content: string, type: string = 'text') {
    if (this.socket) {
      this.socket.emit('message', { roomId, content, type });
    }
  }

  sendTyping(roomId: string) {
    if (this.socket) {
      this.socket.emit('typing', { roomId });
    }
  }

  onMessage(roomId: string, handler: Function) {
    if (!this.messageHandlers.has(roomId)) {
      this.messageHandlers.set(roomId, new Set());
    }
    this.messageHandlers.get(roomId)!.add(handler);
  }

  offMessage(roomId: string, handler: Function) {
    const handlers = this.messageHandlers.get(roomId);
    if (handlers) {
      handlers.delete(handler);
    }
  }

  onTyping(roomId: string, handler: Function) {
    if (!this.typingHandlers.has(roomId)) {
      this.typingHandlers.set(roomId, new Set());
    }
    this.typingHandlers.get(roomId)!.add(handler);
  }

  offTyping(roomId: string, handler: Function) {
    const handlers = this.typingHandlers.get(roomId);
    if (handlers) {
      handlers.delete(handler);
    }
  }

  onNotification(handler: Function) {
    this.notificationHandlers.add(handler);
  }

  offNotification(handler: Function) {
    this.notificationHandlers.delete(handler);
  }
}

export default new WebSocketService();