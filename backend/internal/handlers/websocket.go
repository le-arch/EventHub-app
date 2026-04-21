package handlers

import (
    "encoding/json"
    "log"
    "net/http"
    "sync"
    "time"
    
    "github.com/gin-gonic/gin"
    "github.com/google/uuid"
    "github.com/gorilla/websocket"
)

var upgrader = websocket.Upgrader{
    CheckOrigin: func(r *http.Request) bool {
        return true
    },
    ReadBufferSize:  1024,
    WriteBufferSize: 1024,
}

type Client struct {
    ID       string
    UserID   string
    Username string
    RoomID   string
    Conn     *websocket.Conn
    Send     chan []byte
    Hub      *Hub
}

type Message struct {
    ID        string    `json:"id"`
    RoomID    string    `json:"room_id"`
    UserID    string    `json:"user_id"`
    Username  string    `json:"username"`
    Content   string    `json:"content"`
    Type      string    `json:"type"`
    FileURL   string    `json:"file_url,omitempty"`
    FileName  string    `json:"file_name,omitempty"`
    CreatedAt time.Time `json:"created_at"`
}

type Hub struct {
    Rooms      map[string]map[*Client]bool
    Clients    map[*Client]bool
    Broadcast  chan []byte
    Register   chan *Client
    Unregister chan *Client
    mu         sync.RWMutex
}

func NewHub() *Hub {
    return &Hub{
        Rooms:      make(map[string]map[*Client]bool),
        Clients:    make(map[*Client]bool),
        Broadcast:  make(chan []byte),
        Register:   make(chan *Client),
        Unregister: make(chan *Client),
    }
}

func (h *Hub) Run() {
    for {
        select {
        case client := <-h.Register:
            h.mu.Lock()
            h.Clients[client] = true
            if h.Rooms[client.RoomID] == nil {
                h.Rooms[client.RoomID] = make(map[*Client]bool)
            }
            h.Rooms[client.RoomID][client] = true
            h.mu.Unlock()
            
            joinMsg := Message{
                ID:        uuid.New().String(),
                RoomID:    client.RoomID,
                Username:  client.Username,
                Content:   client.Username + " joined the room",
                Type:      "system",
                CreatedAt: time.Now(),
            }
            h.broadcastToRoom(client.RoomID, joinMsg)
            
        case client := <-h.Unregister:
            h.mu.Lock()
            if _, ok := h.Clients[client]; ok {
                delete(h.Clients, client)
                close(client.Send)
                
                if room, ok := h.Rooms[client.RoomID]; ok {
                    delete(room, client)
                    
                    leaveMsg := Message{
                        ID:        uuid.New().String(),
                        RoomID:    client.RoomID,
                        Username:  client.Username,
                        Content:   client.Username + " left the room",
                        Type:      "system",
                        CreatedAt: time.Now(),
                    }
                    h.broadcastToRoom(client.RoomID, leaveMsg)
                }
            }
            h.mu.Unlock()
            
        case message := <-h.Broadcast:
            var msg Message
            json.Unmarshal(message, &msg)
            h.broadcastToRoom(msg.RoomID, msg)
        }
    }
}

func (h *Hub) broadcastToRoom(roomID string, msg Message) {
    h.mu.RLock()
    defer h.mu.RUnlock()
    
    if room, ok := h.Rooms[roomID]; ok {
        msgBytes, _ := json.Marshal(msg)
        for client := range room {
            select {
            case client.Send <- msgBytes:
            default:
                close(client.Send)
                delete(room, client)
                delete(h.Clients, client)
            }
        }
    }
}

func (c *Client) readPump() {
    defer func() {
        c.Hub.Unregister <- c
        c.Conn.Close()
    }()
    
    for {
        _, message, err := c.Conn.ReadMessage()
        if err != nil {
            break
        }
        
        var msg Message
        json.Unmarshal(message, &msg)
        msg.ID = uuid.New().String()
        msg.RoomID = c.RoomID
        msg.UserID = c.UserID
        msg.Username = c.Username
        msg.CreatedAt = time.Now()
        
        msgBytes, _ := json.Marshal(msg)
        c.Hub.Broadcast <- msgBytes
    }
}

func (c *Client) writePump() {
    ticker := time.NewTicker(54 * time.Second)
    defer func() {
        ticker.Stop()
        c.Conn.Close()
    }()
    
    for {
        select {
        case message, ok := <-c.Send:
            if !ok {
                c.Conn.WriteMessage(websocket.CloseMessage, []byte{})
                return
            }
            
            c.Conn.WriteMessage(websocket.TextMessage, message)
        case <-ticker.C:
            c.Conn.WriteMessage(websocket.PingMessage, nil)
        }
    }
}

func ServeWS(hub *Hub, c *gin.Context) {
    roomID := c.Param("roomId")
    userID := c.Query("userId")
    username := c.Query("username")
    
    conn, err := upgrader.Upgrade(c.Writer, c.Request, nil)
    if err != nil {
        log.Printf("WebSocket upgrade error: %v", err)
        return
    }
    
    client := &Client{
        ID:       uuid.New().String(),
        UserID:   userID,
        Username: username,
        RoomID:   roomID,
        Conn:     conn,
        Send:     make(chan []byte, 256),
        Hub:      hub,
    }
    
    client.Hub.Register <- client
    
    go client.writePump()
    go client.readPump()
}