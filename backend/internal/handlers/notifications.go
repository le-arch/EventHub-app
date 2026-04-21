package handlers

import (
    "database/sql"
    "eventhub/internal/models"
    "net/http"
    
    "github.com/gin-gonic/gin"
    "github.com/google/uuid"
)

type NotificationHandler struct {
    DB  *sql.DB
    Hub *Hub
}

func (h *NotificationHandler) GetNotifications(c *gin.Context) {
    userID := c.GetString("userID")
    
    query := `
        SELECT id, user_id, title, message, type, read, data, created_at
        FROM notifications
        WHERE user_id = $1
        ORDER BY created_at DESC
        LIMIT 50
    `
    
    rows, err := h.DB.Query(query, userID)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    defer rows.Close()
    
    var notifications []models.Notification
    for rows.Next() {
        var n models.Notification
        err := rows.Scan(&n.ID, &n.UserID, &n.Title, &n.Message, &n.Type, &n.Read, &n.Data, &n.CreatedAt)
        if err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
            return
        }
        notifications = append(notifications, n)
    }
    
    c.JSON(http.StatusOK, notifications)
}

func (h *NotificationHandler) MarkAsRead(c *gin.Context) {
    notificationID := c.Param("id")
    userID := c.GetString("userID")
    
    query := `UPDATE notifications SET read = true WHERE id = $1 AND user_id = $2`
    _, err := h.DB.Exec(query, notificationID, userID)
    
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    
    c.JSON(http.StatusOK, gin.H{"message": "Notification marked as read"})
}

func (h *NotificationHandler) MarkAllAsRead(c *gin.Context) {
    userID := c.GetString("userID")
    
    query := `UPDATE notifications SET read = true WHERE user_id = $1 AND read = false`
    _, err := h.DB.Exec(query, userID)
    
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    
    c.JSON(http.StatusOK, gin.H{"message": "All notifications marked as read"})
}

func (h *NotificationHandler) CreateNotification(userID uuid.UUID, title, message, nType string, data []byte) error {
    query := `INSERT INTO notifications (user_id, title, message, type, data) VALUES ($1, $2, $3, $4, $5)`
    _, err := h.DB.Exec(query, userID, title, message, nType, data)
    return err
}