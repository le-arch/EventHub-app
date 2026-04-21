package handlers

import (
    "database/sql"
    "eventhub/internal/models"
    "net/http"
    "strconv"
    "time"
    
    "github.com/gin-gonic/gin"
    "github.com/google/uuid"
)

type EventHandler struct {
    DB *sql.DB
}

func (h *EventHandler) GetEvents(c *gin.Context) {
    category := c.Query("category")
    search := c.Query("search")
    startDate := c.Query("start_date")
    endDate := c.Query("end_date")
    page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
    limit, _ := strconv.Atoi(c.DefaultQuery("limit", "12"))
    offset := (page - 1) * limit
    
    userID := c.GetString("userID")
    
    query := `
        SELECT e.id, e.title, e.description, e.category, e.start_date, e.end_date,
               e.location, e.organizer_id, e.max_attendees, e.image_url, e.created_at,
               u.full_name as organizer_name, u.avatar as organizer_avatar,
               COUNT(ea.user_id) as attendee_count,
               EXISTS(SELECT 1 FROM event_attendees WHERE event_id = e.id AND user_id = $1) as is_attending
        FROM events e
        JOIN users u ON e.organizer_id = u.id
        LEFT JOIN event_attendees ea ON e.id = ea.event_id
        WHERE 1=1
    `
    args := []interface{}{userID}
    argCount := 2
    
    if category != "" && category != "All" {
        query += ` AND e.category = $` + strconv.Itoa(argCount)
        args = append(args, category)
        argCount++
    }
    
    if search != "" {
        query += ` AND (e.title ILIKE $` + strconv.Itoa(argCount) + 
                 ` OR e.description ILIKE $` + strconv.Itoa(argCount) + `)`
        args = append(args, "%"+search+"%")
        argCount++
    }
    
    if startDate != "" {
        query += ` AND e.start_date >= $` + strconv.Itoa(argCount)
        args = append(args, startDate)
        argCount++
    }
    
    if endDate != "" {
        query += ` AND e.end_date <= $` + strconv.Itoa(argCount)
        args = append(args, endDate)
        argCount++
    }
    
    query += ` GROUP BY e.id, u.full_name, u.avatar
               ORDER BY e.start_date ASC
               LIMIT $` + strconv.Itoa(argCount) + ` OFFSET $` + strconv.Itoa(argCount+1)
    args = append(args, limit, offset)
    
    rows, err := h.DB.Query(query, args...)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    defer rows.Close()
    
    var events []models.EventWithDetails
    for rows.Next() {
        var event models.EventWithDetails
        err := rows.Scan(
            &event.ID, &event.Title, &event.Description, &event.Category,
            &event.StartDate, &event.EndDate, &event.Location, &event.OrganizerID,
            &event.MaxAttendees, &event.ImageURL, &event.CreatedAt,
            &event.OrganizerName, &event.OrganizerAvatar, &event.AttendeeCount,
            &event.IsAttending,
        )
        if err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
            return
        }
        events = append(events, event)
    }
    
    var total int
    countQuery := `SELECT COUNT(*) FROM events WHERE 1=1`
    h.DB.QueryRow(countQuery).Scan(&total)
    
    c.JSON(http.StatusOK, gin.H{
        "events": events,
        "pagination": gin.H{
            "current_page": page,
            "total_pages":  (total + limit - 1) / limit,
            "total_items":  total,
            "limit":        limit,
        },
    })
}

func (h *EventHandler) CreateEvent(c *gin.Context) {
    userID := c.GetString("userID")
    
    var event models.Event
    if err := c.ShouldBindJSON(&event); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }
    
    event.ID = uuid.New()
    event.OrganizerID = uuid.MustParse(userID)
    
    query := `
        INSERT INTO events (id, title, description, category, start_date, end_date,
                           location, organizer_id, max_attendees, image_url)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING created_at
    `
    
    err := h.DB.QueryRow(
        query, event.ID, event.Title, event.Description, event.Category,
        event.StartDate, event.EndDate, event.Location, event.OrganizerID,
        event.MaxAttendees, event.ImageURL,
    ).Scan(&event.CreatedAt)
    
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    
    c.JSON(http.StatusCreated, event)
}

func (h *EventHandler) GetEvent(c *gin.Context) {
    id := c.Param("id")
    userID := c.GetString("userID")
    
    var event models.EventWithDetails
    query := `
        SELECT e.id, e.title, e.description, e.category, e.start_date, e.end_date,
               e.location, e.organizer_id, e.max_attendees, e.image_url, e.created_at,
               u.full_name as organizer_name, u.avatar as organizer_avatar,
               u.bio as organizer_bio, u.email as organizer_email,
               COUNT(ea.user_id) as attendee_count,
               EXISTS(SELECT 1 FROM event_attendees WHERE event_id = e.id AND user_id = $2) as is_attending
        FROM events e
        JOIN users u ON e.organizer_id = u.id
        LEFT JOIN event_attendees ea ON e.id = ea.event_id
        WHERE e.id = $1
        GROUP BY e.id, u.full_name, u.avatar, u.bio, u.email
    `
    
    err := h.DB.QueryRow(query, id, userID).Scan(
        &event.ID, &event.Title, &event.Description, &event.Category,
        &event.StartDate, &event.EndDate, &event.Location, &event.OrganizerID,
        &event.MaxAttendees, &event.ImageURL, &event.CreatedAt,
        &event.OrganizerName, &event.OrganizerAvatar, &event.OrganizerBio,
        &event.OrganizerEmail, &event.AttendeeCount, &event.IsAttending,
    )
    
    if err != nil {
        if err == sql.ErrNoRows {
            c.JSON(http.StatusNotFound, gin.H{"error": "Event not found"})
            return
        }
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    
    attendeesQuery := `
        SELECT u.id, u.full_name, u.avatar, u.email
        FROM event_attendees ea
        JOIN users u ON ea.user_id = u.id
        WHERE ea.event_id = $1
        ORDER BY ea.created_at DESC
        LIMIT 10
    `
    
    rows, err := h.DB.Query(attendeesQuery, id)
    if err == nil {
        defer rows.Close()
        for rows.Next() {
            var attendee models.User
            rows.Scan(&attendee.ID, &attendee.FullName, &attendee.Avatar, &attendee.Email)
            event.Attendees = append(event.Attendees, attendee)
        }
    }
    
    c.JSON(http.StatusOK, event)
}

func (h *EventHandler) UpdateEvent(c *gin.Context) {
    id := c.Param("id")
    userID := c.GetString("userID")
    
    var event models.Event
    if err := c.ShouldBindJSON(&event); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }
    
    var organizerID string
    checkQuery := `SELECT organizer_id FROM events WHERE id = $1`
    err := h.DB.QueryRow(checkQuery, id).Scan(&organizerID)
    if err != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "Event not found"})
        return
    }
    
    if organizerID != userID {
        c.JSON(http.StatusForbidden, gin.H{"error": "Only organizer can update event"})
        return
    }
    
    query := `
        UPDATE events 
        SET title = $1, description = $2, category = $3, start_date = $4,
            end_date = $5, location = $6, max_attendees = $7, image_url = $8,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $9
    `
    
    _, err = h.DB.Exec(
        query, event.Title, event.Description, event.Category,
        event.StartDate, event.EndDate, event.Location, event.MaxAttendees,
        event.ImageURL, id,
    )
    
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    
    c.JSON(http.StatusOK, gin.H{"message": "Event updated successfully"})
}

func (h *EventHandler) DeleteEvent(c *gin.Context) {
    id := c.Param("id")
    userID := c.GetString("userID")
    
    var organizerID string
    checkQuery := `SELECT organizer_id FROM events WHERE id = $1`
    err := h.DB.QueryRow(checkQuery, id).Scan(&organizerID)
    if err != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "Event not found"})
        return
    }
    
    if organizerID != userID {
        c.JSON(http.StatusForbidden, gin.H{"error": "Only organizer can delete event"})
        return
    }
    
    query := `DELETE FROM events WHERE id = $1`
    _, err = h.DB.Exec(query, id)
    
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    
    c.JSON(http.StatusOK, gin.H{"message": "Event deleted successfully"})
}

func (h *EventHandler) JoinEvent(c *gin.Context) {
    eventID := c.Param("id")
    userID := c.GetString("userID")
    
    var maxAttendees int
    var attendeeCount int
    
    query := `
        SELECT e.max_attendees, COUNT(ea.user_id)
        FROM events e
        LEFT JOIN event_attendees ea ON e.id = ea.event_id
        WHERE e.id = $1
        GROUP BY e.id
    `
    
    err := h.DB.QueryRow(query, eventID).Scan(&maxAttendees, &attendeeCount)
    if err != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "Event not found"})
        return
    }
    
    if attendeeCount >= maxAttendees && maxAttendees > 0 {
        c.JSON(http.StatusBadRequest, gin.H{"error": "Event is full"})
        return
    }
    
    insertQuery := `
        INSERT INTO event_attendees (event_id, user_id)
        VALUES ($1, $2)
        ON CONFLICT (event_id, user_id) DO NOTHING
    `
    
    _, err = h.DB.Exec(insertQuery, eventID, userID)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    
    c.JSON(http.StatusOK, gin.H{"message": "Successfully joined event"})
}

func (h *EventHandler) LeaveEvent(c *gin.Context) {
    eventID := c.Param("id")
    userID := c.GetString("userID")
    
    query := `DELETE FROM event_attendees WHERE event_id = $1 AND user_id = $2`
    _, err := h.DB.Exec(query, eventID, userID)
    
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    
    c.JSON(http.StatusOK, gin.H{"message": "Successfully left event"})
}

func (h *EventHandler) GetCalendarEvents(c *gin.Context) {
    userID := c.GetString("userID")
    startDate := c.Query("start_date")
    endDate := c.Query("end_date")
    
    query := `
        SELECT e.id, e.title, e.description, e.category, e.start_date, e.end_date,
               e.location, e.organizer_id, e.max_attendees, e.image_url, e.created_at
        FROM events e
        JOIN event_attendees ea ON e.id = ea.event_id
        WHERE ea.user_id = $1
        AND e.start_date >= $2
        AND e.end_date <= $3
        UNION
        SELECT e.id, e.title, e.description, e.category, e.start_date, e.end_date,
               e.location, e.organizer_id, e.max_attendees, e.image_url, e.created_at
        FROM events e
        WHERE e.organizer_id = $1
        AND e.start_date >= $2
        AND e.end_date <= $3
        ORDER BY start_date ASC
    `
    
    rows, err := h.DB.Query(query, userID, startDate, endDate)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    defer rows.Close()
    
    var events []models.Event
    for rows.Next() {
        var event models.Event
        err := rows.Scan(
            &event.ID, &event.Title, &event.Description, &event.Category,
            &event.StartDate, &event.EndDate, &event.Location, &event.OrganizerID,
            &event.MaxAttendees, &event.ImageURL, &event.CreatedAt,
        )
        if err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
            return
        }
        events = append(events, event)
    }
    
    c.JSON(http.StatusOK, events)
}