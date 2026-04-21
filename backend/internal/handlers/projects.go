package handlers

import (
    "database/sql"
    "eventhub/internal/models"
    "net/http"
    
    "github.com/gin-gonic/gin"
    "github.com/google/uuid"
)

type ProjectHandler struct {
    DB *sql.DB
}

func (h *ProjectHandler) GetProjects(c *gin.Context) {
    userID := c.GetString("userID")
    
    query := `
        SELECT p.id, p.name, p.description, p.owner_id, u.full_name as owner_name,
               p.status, p.start_date, p.end_date, p.created_at, p.updated_at,
               COALESCE(
                   (SELECT COUNT(*) FROM todos t WHERE t.project_id = p.id AND t.status = 'completed') * 100.0 / 
                   NULLIF((SELECT COUNT(*) FROM todos t WHERE t.project_id = p.id), 0),
                   0
               ) as progress
        FROM projects p
        JOIN users u ON p.owner_id = u.id
        JOIN project_members pm ON p.id = pm.project_id
        WHERE pm.user_id = $1 OR p.owner_id = $1
        GROUP BY p.id, u.full_name
        ORDER BY p.created_at DESC
    `
    
    rows, err := h.DB.Query(query, userID)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    defer rows.Close()
    
    var projects []models.Project
    for rows.Next() {
        var project models.Project
        err := rows.Scan(
            &project.ID, &project.Name, &project.Description, &project.OwnerID,
            &project.OwnerName, &project.Status, &project.StartDate, &project.EndDate,
            &project.CreatedAt, &project.UpdatedAt, &project.Progress,
        )
        if err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
            return
        }
        projects = append(projects, project)
    }
    
    c.JSON(http.StatusOK, projects)
}

func (h *ProjectHandler) CreateProject(c *gin.Context) {
    userID := c.GetString("userID")
    
    var input struct {
        Name        string `json:"name" binding:"required"`
        Description string `json:"description"`
        StartDate   string `json:"start_date"`
        EndDate     string `json:"end_date"`
    }
    
    if err := c.ShouldBindJSON(&input); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }
    
    projectID := uuid.New()
    query := `
        INSERT INTO projects (id, name, description, owner_id, start_date, end_date)
        VALUES ($1, $2, $3, $4, $5, $6)
    `
    
    _, err := h.DB.Exec(query, projectID, input.Name, input.Description, userID, input.StartDate, input.EndDate)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    
    // Add owner as member
    memberQuery := `INSERT INTO project_members (project_id, user_id, role) VALUES ($1, $2, 'owner')`
    h.DB.Exec(memberQuery, projectID, userID)
    
    c.JSON(http.StatusCreated, gin.H{
        "id":          projectID,
        "name":        input.Name,
        "description": input.Description,
        "status":      "active",
    })
}

func (h *ProjectHandler) GetProject(c *gin.Context) {
    projectID := c.Param("id")
    userID := c.GetString("userID")
    
    var project models.Project
    query := `
        SELECT p.id, p.name, p.description, p.owner_id, u.full_name as owner_name,
               p.status, p.start_date, p.end_date, p.created_at, p.updated_at,
               COALESCE(
                   (SELECT COUNT(*) FROM todos t WHERE t.project_id = p.id AND t.status = 'completed') * 100.0 / 
                   NULLIF((SELECT COUNT(*) FROM todos t WHERE t.project_id = p.id), 0),
                   0
               ) as progress
        FROM projects p
        JOIN users u ON p.owner_id = u.id
        WHERE p.id = $1 AND EXISTS(
            SELECT 1 FROM project_members pm WHERE pm.project_id = p.id AND pm.user_id = $2
        )
    `
    
    err := h.DB.QueryRow(query, projectID, userID).Scan(
        &project.ID, &project.Name, &project.Description, &project.OwnerID,
        &project.OwnerName, &project.Status, &project.StartDate, &project.EndDate,
        &project.CreatedAt, &project.UpdatedAt, &project.Progress,
    )
    
    if err != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "Project not found"})
        return
    }
    
    c.JSON(http.StatusOK, project)
}

func (h *ProjectHandler) UpdateProject(c *gin.Context) {
    projectID := c.Param("id")
    userID := c.GetString("userID")
    
    var input struct {
        Name        string `json:"name"`
        Description string `json:"description"`
        Status      string `json:"status"`
        StartDate   string `json:"start_date"`
        EndDate     string `json:"end_date"`
    }
    
    if err := c.ShouldBindJSON(&input); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }
    
    // Check if user is owner or admin
    var role string
    roleQuery := `SELECT role FROM project_members WHERE project_id = $1 AND user_id = $2`
    h.DB.QueryRow(roleQuery, projectID, userID).Scan(&role)
    
    if role != "owner" && role != "admin" {
        c.JSON(http.StatusForbidden, gin.H{"error": "Insufficient permissions"})
        return
    }
    
    query := `
        UPDATE projects 
        SET name = $1, description = $2, status = $3, start_date = $4, end_date = $5, updated_at = CURRENT_TIMESTAMP
        WHERE id = $6
    `
    
    _, err := h.DB.Exec(query, input.Name, input.Description, input.Status, input.StartDate, input.EndDate, projectID)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    
    c.JSON(http.StatusOK, gin.H{"message": "Project updated successfully"})
}

func (h *ProjectHandler) DeleteProject(c *gin.Context) {
    projectID := c.Param("id")
    userID := c.GetString("userID")
    
    var ownerID string
    checkQuery := `SELECT owner_id FROM projects WHERE id = $1`
    err := h.DB.QueryRow(checkQuery, projectID).Scan(&ownerID)
    if err != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "Project not found"})
        return
    }
    
    if ownerID != userID {
        c.JSON(http.StatusForbidden, gin.H{"error": "Only owner can delete project"})
        return
    }
    
    query := `DELETE FROM projects WHERE id = $1`
    _, err = h.DB.Exec(query, projectID)
    
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    
    c.JSON(http.StatusOK, gin.H{"message": "Project deleted successfully"})
}

func (h *ProjectHandler) GetProjectMembers(c *gin.Context) {
    projectID := c.Param("id")
    
    query := `
        SELECT u.id, u.full_name, u.email, u.avatar, pm.role, pm.created_at
        FROM project_members pm
        JOIN users u ON pm.user_id = u.id
        WHERE pm.project_id = $1
        ORDER BY pm.created_at ASC
    `
    
    rows, err := h.DB.Query(query, projectID)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    defer rows.Close()
    
    var members []models.ProjectMember
    for rows.Next() {
        var member models.ProjectMember
        err := rows.Scan(&member.UserID, &member.FullName, &member.Email, &member.Avatar, &member.Role, &member.CreatedAt)
        if err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
            return
        }
        members = append(members, member)
    }
    
    c.JSON(http.StatusOK, members)
}

func (h *ProjectHandler) AddProjectMember(c *gin.Context) {
    projectID := c.Param("id")
    
    var input struct {
        Email string `json:"email" binding:"required,email"`
        Role  string `json:"role"`
    }
    
    if err := c.ShouldBindJSON(&input); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }
    
    if input.Role == "" {
        input.Role = "member"
    }
    
    var userID string
    userQuery := `SELECT id FROM users WHERE email = $1`
    err := h.DB.QueryRow(userQuery, input.Email).Scan(&userID)
    if err != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
        return
    }
    
    query := `INSERT INTO project_members (project_id, user_id, role) VALUES ($1, $2, $3)`
    _, err = h.DB.Exec(query, projectID, userID, input.Role)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    
    c.JSON(http.StatusOK, gin.H{"message": "Member added successfully"})
}

func (h *ProjectHandler) RemoveProjectMember(c *gin.Context) {
    projectID := c.Param("id")
    targetUserID := c.Param("userId")
    
    query := `DELETE FROM project_members WHERE project_id = $1 AND user_id = $2`
    _, err := h.DB.Exec(query, projectID, targetUserID)
    
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    
    c.JSON(http.StatusOK, gin.H{"message": "Member removed successfully"})
}