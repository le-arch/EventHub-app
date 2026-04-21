package handlers

import (
    "database/sql"
    "eventhub/internal/models"
    "net/http"
    
    "github.com/gin-gonic/gin"
    "github.com/google/uuid"
)

type TodoHandler struct {
    DB *sql.DB
}

func (h *TodoHandler) GetTodos(c *gin.Context) {
    userID := c.GetString("userID")
    
    query := `
        SELECT t.id, t.title, t.description, t.project_id, p.name as project_name,
               t.assigned_to, u.full_name as assignee_name, t.created_by,
               t.status, t.priority, t.due_date, t.created_at, t.updated_at
        FROM todos t
        LEFT JOIN projects p ON t.project_id = p.id
        LEFT JOIN users u ON t.assigned_to = u.id
        WHERE t.assigned_to = $1 OR t.created_by = $1
        ORDER BY t.due_date ASC, t.priority DESC
    `
    
    rows, err := h.DB.Query(query, userID)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    defer rows.Close()
    
    var todos []models.Todo
    for rows.Next() {
        var todo models.Todo
        var projectName, assigneeName sql.NullString
        var assignedTo sql.NullString
        
        err := rows.Scan(
            &todo.ID, &todo.Title, &todo.Description, &todo.ProjectID, &projectName,
            &assignedTo, &assigneeName, &todo.CreatedBy,
            &todo.Status, &todo.Priority, &todo.DueDate, &todo.CreatedAt, &todo.UpdatedAt,
        )
        if err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
            return
        }
        
        todo.ProjectName = projectName.String
        todo.AssigneeName = assigneeName.String
        if assignedTo.Valid {
            id := uuid.MustParse(assignedTo.String)
            todo.AssignedTo = &id
        }
        
        todos = append(todos, todo)
    }
    
    c.JSON(http.StatusOK, todos)
}

func (h *TodoHandler) CreateTodo(c *gin.Context) {
    userID := c.GetString("userID")
    
    var input struct {
        Title       string `json:"title" binding:"required"`
        Description string `json:"description"`
        ProjectID   string `json:"project_id"`
        AssignedTo  string `json:"assigned_to"`
        Priority    string `json:"priority"`
        DueDate     string `json:"due_date"`
    }
    
    if err := c.ShouldBindJSON(&input); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }
    
    if input.Priority == "" {
        input.Priority = "medium"
    }
    
    todoID := uuid.New()
    query := `
        INSERT INTO todos (id, title, description, project_id, assigned_to, created_by, priority, due_date)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    `
    
    _, err := h.DB.Exec(query, todoID, input.Title, input.Description, input.ProjectID,
        input.AssignedTo, userID, input.Priority, input.DueDate)
    
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    
    c.JSON(http.StatusCreated, gin.H{
        "id":          todoID,
        "title":       input.Title,
        "description": input.Description,
        "status":      "pending",
        "priority":    input.Priority,
    })
}

func (h *TodoHandler) UpdateTodo(c *gin.Context) {
    todoID := c.Param("id")
    
    var input struct {
        Title       string `json:"title"`
        Description string `json:"description"`
        Status      string `json:"status"`
        Priority    string `json:"priority"`
        AssignedTo  string `json:"assigned_to"`
        DueDate     string `json:"due_date"`
    }
    
    if err := c.ShouldBindJSON(&input); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }
    
    query := `
        UPDATE todos 
        SET title = COALESCE(NULLIF($1, ''), title),
            description = COALESCE(NULLIF($2, ''), description),
            status = COALESCE(NULLIF($3, ''), status),
            priority = COALESCE(NULLIF($4, ''), priority),
            assigned_to = COALESCE(NULLIF($5, '')::uuid, assigned_to),
            due_date = COALESCE(NULLIF($6, '')::timestamp, due_date),
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $7
    `
    
    _, err := h.DB.Exec(query, input.Title, input.Description, input.Status,
        input.Priority, input.AssignedTo, input.DueDate, todoID)
    
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    
    c.JSON(http.StatusOK, gin.H{"message": "Todo updated successfully"})
}

func (h *TodoHandler) DeleteTodo(c *gin.Context) {
    todoID := c.Param("id")
    
    query := `DELETE FROM todos WHERE id = $1`
    _, err := h.DB.Exec(query, todoID)
    
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    
    c.JSON(http.StatusOK, gin.H{"message": "Todo deleted successfully"})
}

func (h *TodoHandler) GetProjectTodos(c *gin.Context) {
    projectID := c.Param("id")
    
    query := `
        SELECT t.id, t.title, t.description, t.project_id, p.name as project_name,
               t.assigned_to, u.full_name as assignee_name, t.created_by,
               t.status, t.priority, t.due_date, t.created_at, t.updated_at
        FROM todos t
        LEFT JOIN projects p ON t.project_id = p.id
        LEFT JOIN users u ON t.assigned_to = u.id
        WHERE t.project_id = $1
        ORDER BY t.status, t.priority DESC, t.due_date ASC
    `
    
    rows, err := h.DB.Query(query, projectID)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    defer rows.Close()
    
    var todos []models.Todo
    for rows.Next() {
        var todo models.Todo
        var projectName, assigneeName sql.NullString
        var assignedTo sql.NullString
        
        err := rows.Scan(
            &todo.ID, &todo.Title, &todo.Description, &todo.ProjectID, &projectName,
            &assignedTo, &assigneeName, &todo.CreatedBy,
            &todo.Status, &todo.Priority, &todo.DueDate, &todo.CreatedAt, &todo.UpdatedAt,
        )
        if err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
            return
        }
        
        todo.ProjectName = projectName.String
        todo.AssigneeName = assigneeName.String
        if assignedTo.Valid {
            id := uuid.MustParse(assignedTo.String)
            todo.AssignedTo = &id
        }
        
        todos = append(todos, todo)
    }
    
    c.JSON(http.StatusOK, todos)
}