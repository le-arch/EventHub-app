package handlers

import (
    "database/sql"
    "eventhub/internal/models"
    "fmt"
    "net/http"
    
    "github.com/gin-gonic/gin"
    "github.com/google/uuid"
)

type MeetingHandler struct {
    DB *sql.DB
}

func (h *MeetingHandler) GetMeetings(c *gin.Context) {
    userID := c.GetString("userID")
    
    query := `
        SELECT m.id, m.title, m.description, m.project_id, p.name as project_name,
               m.host_id, u.full_name as host_name, m.start_time, m.end_time,
               m.meeting_link, m.status, m.created_at,
               COUNT(ma.user_id) as attendees_count
        FROM meetings m
        LEFT JOIN projects p ON m.project_id = p.id
        LEFT JOIN users u ON m.host_id = u.id
        LEFT JOIN meeting_attendees ma ON m.id = ma.meeting_id
        WHERE m.host_id = $1 OR EXISTS(
            SELECT 1 FROM meeting_attendees WHERE meeting_id = m.id AND user_id = $1
        )
        GROUP BY m.id, p.name, u.full_name
        ORDER BY m.start_time ASC
    `
    
    rows, err := h.DB.Query(query, userID)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    defer rows.Close()
    
    var meetings []models.Meeting
    for rows.Next() {
        var meeting models.Meeting
        err := rows.Scan(
            &meeting.ID, &meeting.Title, &meeting.Description, &meeting.ProjectID,
            &meeting.ProjectName, &meeting.HostID, &meeting.HostName, &meeting.StartTime,
            &meeting.EndTime, &meeting.MeetingLink, &meeting.Status, &meeting.CreatedAt,
            &meeting.AttendeesCount,
        )
        if err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
            return
        }
        meetings = append(meetings, meeting)
    }
    
    c.JSON(http.StatusOK, meetings)
}

func (h *MeetingHandler) CreateMeeting(c *gin.Context) {
    userID := c.GetString("userID")
    
    var input struct {
        Title       string `json:"title" binding:"required"`
        Description string `json:"description"`
        ProjectID   string `json:"project_id"`
        StartTime   string `json:"start_time" binding:"required"`
        EndTime     string `json:"end_time" binding:"required"`
    }
    
    if err := c.ShouldBindJSON(&input); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }
    
    meetingID := uuid.New()
    meetingLink := fmt.Sprintf("https://meet.eventhub.com/%s", meetingID)
    
    query := `
        INSERT INTO meetings (id, title, description, project_id, host_id, start_time, end_time, meeting_link)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    `
    
    _, err := h.DB.Exec(query, meetingID, input.Title, input.Description,
        input.ProjectID, userID, input.StartTime, input.EndTime, meetingLink)
    
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    
    // Add host as attendee
    attendeeQuery := `INSERT INTO meeting_attendees (meeting_id, user_id, status) VALUES ($1, $2, 'accepted')`
    h.DB.Exec(attendeeQuery, meetingID, userID)
    
    c.JSON(http.StatusCreated, gin.H{
        "id":           meetingID,
        "title":        input.Title,
        "description":  input.Description,
        "meeting_link": meetingLink,
        "status":       "upcoming",
    })
}

func (h *MeetingHandler) GetMeeting(c *gin.Context) {
    meetingID := c.Param("id")
    
    var meeting models.Meeting
    query := `
        SELECT m.id, m.title, m.description, m.project_id, p.name as project_name,
               m.host_id, u.full_name as host_name, m.start_time, m.end_time,
               m.meeting_link, m.status, m.created_at,
               COUNT(ma.user_id) as attendees_count
        FROM meetings m
        LEFT JOIN projects p ON m.project_id = p.id
        LEFT JOIN users u ON m.host_id = u.id
        LEFT JOIN meeting_attendees ma ON m.id = ma.meeting_id
        WHERE m.id = $1
        GROUP BY m.id, p.name, u.full_name
    `
    
    err := h.DB.QueryRow(query, meetingID).Scan(
        &meeting.ID, &meeting.Title, &meeting.Description, &meeting.ProjectID,
        &meeting.ProjectName, &meeting.HostID, &meeting.HostName, &meeting.StartTime,
        &meeting.EndTime, &meeting.MeetingLink, &meeting.Status, &meeting.CreatedAt,
        &meeting.AttendeesCount,
    )
    
    if err != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "Meeting not found"})
        return
    }
    
    c.JSON(http.StatusOK, meeting)
}

func (h *MeetingHandler) UpdateMeeting(c *gin.Context) {
    meetingID := c.Param("id")
    userID := c.GetString("userID")
    
    var hostID string
    checkQuery := `SELECT host_id FROM meetings WHERE id = $1`
    err := h.DB.QueryRow(checkQuery, meetingID).Scan(&hostID)
    if err != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "Meeting not found"})
        return
    }
    
    if hostID != userID {
        c.JSON(http.StatusForbidden, gin.H{"error": "Only host can update meeting"})
        return
    }
    
    var input struct {
        Title       string `json:"title"`
        Description string `json:"description"`
        StartTime   string `json:"start_time"`
        EndTime     string `json:"end_time"`
        Status      string `json:"status"`
    }
    
    if err := c.ShouldBindJSON(&input); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }
    
    query := `
        UPDATE meetings 
        SET title = COALESCE(NULLIF($1, ''), title),
            description = COALESCE(NULLIF($2, ''), description),
            start_time = COALESCE(NULLIF($3, '')::timestamp, start_time),
            end_time = COALESCE(NULLIF($4, '')::timestamp, end_time),
            status = COALESCE(NULLIF($5, ''), status),
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $6
    `
    
    _, err = h.DB.Exec(query, input.Title, input.Description, input.StartTime,
        input.EndTime, input.Status, meetingID)
    
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    
    c.JSON(http.StatusOK, gin.H{"message": "Meeting updated successfully"})
}

func (h *MeetingHandler) DeleteMeeting(c *gin.Context) {
    meetingID := c.Param("id")
    userID := c.GetString("userID")
    
    var hostID string
    checkQuery := `SELECT host_id FROM meetings WHERE id = $1`
    err := h.DB.QueryRow(checkQuery, meetingID).Scan(&hostID)
    if err != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "Meeting not found"})
        return
    }
    
    if hostID != userID {
        c.JSON(http.StatusForbidden, gin.H{"error": "Only host can delete meeting"})
        return
    }
    
    query := `DELETE FROM meetings WHERE id = $1`
    _, err = h.DB.Exec(query, meetingID)
    
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    
    c.JSON(http.StatusOK, gin.H{"message": "Meeting deleted successfully"})
}

func (h *MeetingHandler) GetProjectMeetings(c *gin.Context) {
    projectID := c.Param("id")
    
    query := `
        SELECT m.id, m.title, m.description, m.project_id, p.name as project_name,
               m.host_id, u.full_name as host_name, m.start_time, m.end_time,
               m.meeting_link, m.status, m.created_at,
               COUNT(ma.user_id) as attendees_count
        FROM meetings m
        LEFT JOIN projects p ON m.project_id = p.id
        LEFT JOIN users u ON m.host_id = u.id
        LEFT JOIN meeting_attendees ma ON m.id = ma.meeting_id
        WHERE m.project_id = $1
        GROUP BY m.id, p.name, u.full_name
        ORDER BY m.start_time ASC
    `
    
    rows, err := h.DB.Query(query, projectID)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    defer rows.Close()
    
    var meetings []models.Meeting
    for rows.Next() {
        var meeting models.Meeting
        err := rows.Scan(
            &meeting.ID, &meeting.Title, &meeting.Description, &meeting.ProjectID,
            &meeting.ProjectName, &meeting.HostID, &meeting.HostName, &meeting.StartTime,
            &meeting.EndTime, &meeting.MeetingLink, &meeting.Status, &meeting.CreatedAt,
            &meeting.AttendeesCount,
        )
        if err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
            return
        }
        meetings = append(meetings, meeting)
    }
    
    c.JSON(http.StatusOK, meetings)
}

func (h *MeetingHandler) GetMeetingMessages(c *gin.Context) {
    meetingID := c.Param("id")
    
    query := `
        SELECT m.id, m.room_id, m.user_id, u.full_name as username,
               m.content, m.type, m.file_url, m.file_name, m.created_at
        FROM messages m
        JOIN users u ON m.user_id = u.id
        WHERE m.room_id = $1
        ORDER BY m.created_at ASC
        LIMIT 100
    `
    
    rows, err := h.DB.Query(query, "meeting:"+meetingID)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    defer rows.Close()
    
    var messages []models.Message
    for rows.Next() {
        var msg models.Message
        err := rows.Scan(
            &msg.ID, &msg.RoomID, &msg.UserID, &msg.Username,
            &msg.Content, &msg.Type, &msg.FileURL, &msg.FileName, &msg.CreatedAt,
        )
        if err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
            return
        }
        messages = append(messages, msg)
    }
    
    c.JSON(http.StatusOK, messages)
}