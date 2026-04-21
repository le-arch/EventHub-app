package handlers

import (
    "database/sql"
    "eventhub/internal/models"
    "net/http"
    
    "github.com/gin-gonic/gin"
)

type AnalyticsHandler struct {
    DB *sql.DB
}

func (h *AnalyticsHandler) GetOverview(c *gin.Context) {
    userID := c.GetString("userID")
    
    var overview models.AnalyticsOverview
    
    // Get total events
    h.DB.QueryRow(`
        SELECT COUNT(*) FROM events 
        WHERE organizer_id = $1 OR EXISTS(
            SELECT 1 FROM event_attendees WHERE event_id = events.id AND user_id = $1
        )
    `, userID).Scan(&overview.TotalEvents)
    
    // Get total projects
    h.DB.QueryRow(`
        SELECT COUNT(*) FROM projects 
        WHERE owner_id = $1 OR EXISTS(
            SELECT 1 FROM project_members WHERE project_id = projects.id AND user_id = $1
        )
    `, userID).Scan(&overview.TotalProjects)
    
    // Get total todos
    h.DB.QueryRow(`
        SELECT COUNT(*) FROM todos 
        WHERE assigned_to = $1 OR created_by = $1
    `, userID).Scan(&overview.TotalTodos)
    
    // Get completed todos
    h.DB.QueryRow(`
        SELECT COUNT(*) FROM todos 
        WHERE (assigned_to = $1 OR created_by = $1) AND status = 'completed'
    `, userID).Scan(&overview.CompletedTodos)
    
    // Get upcoming meetings
    h.DB.QueryRow(`
        SELECT COUNT(*) FROM meetings 
        WHERE (host_id = $1 OR EXISTS(
            SELECT 1 FROM meeting_attendees WHERE meeting_id = meetings.id AND user_id = $1
        )) AND start_time > NOW() AND status = 'upcoming'
    `, userID).Scan(&overview.UpcomingMeetings)
    
    c.JSON(http.StatusOK, overview)
}

func (h *AnalyticsHandler) GetEventAnalytics(c *gin.Context) {
    userID := c.GetString("userID")
    
    // Event categories distribution
    rows, err := h.DB.Query(`
        SELECT category, COUNT(*) as count
        FROM events
        WHERE organizer_id = $1 OR EXISTS(
            SELECT 1 FROM event_attendees WHERE event_id = events.id AND user_id = $1
        )
        GROUP BY category
    `, userID)
    
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    defer rows.Close()
    
    categories := []gin.H{}
    for rows.Next() {
        var category string
        var count int
        rows.Scan(&category, &count)
        categories = append(categories, gin.H{"name": category, "value": count})
    }
    
    c.JSON(http.StatusOK, categories)
}

func (h *AnalyticsHandler) GetProjectAnalytics(c *gin.Context) {
    userID := c.GetString("userID")
    
    // Project progress data
    rows, err := h.DB.Query(`
        SELECT p.name, 
               COALESCE(
                   (SELECT COUNT(*) FROM todos t WHERE t.project_id = p.id AND t.status = 'completed') * 100.0 / 
                   NULLIF((SELECT COUNT(*) FROM todos t WHERE t.project_id = p.id), 0),
                   0
               ) as progress
        FROM projects p
        WHERE p.owner_id = $1 OR EXISTS(
            SELECT 1 FROM project_members pm WHERE pm.project_id = p.id AND pm.user_id = $1
        )
        ORDER BY progress DESC
        LIMIT 10
    `, userID)
    
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    defer rows.Close()
    
    projects := []gin.H{}
    for rows.Next() {
        var name string
        var progress float64
        rows.Scan(&name, &progress)
        projects = append(projects, gin.H{"name": name, "progress": progress})
    }
    
    c.JSON(http.StatusOK, projects)
}