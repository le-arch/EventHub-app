package main

import (
    "eventhub/internal/database"
    "eventhub/internal/handlers"
    "eventhub/internal/middleware"
    "log"
    "os"
    
    "github.com/gin-gonic/gin"
    "github.com/gin-contrib/cors"
    "github.com/joho/godotenv"
)

func main() {
    // Load environment variables
    if err := godotenv.Load(); err != nil {
        log.Println("No .env file found, using defaults")
    }
    
    // Database configuration
    config := &database.Config{
        Host:     getEnv("DB_HOST", "localhost"),
        Port:     getEnv("DB_PORT", "5432"),
        User:     getEnv("DB_USER", "postgres"),
        Password: getEnv("DB_PASSWORD", "password"),
        DBName:   getEnv("DB_NAME", "eventhub"),
    }
    
    // Connect to database
    db, err := database.NewConnection(config)
    if err != nil {
        log.Fatal("❌ Failed to connect to database:", err)
    }
    defer db.Close()
    log.Println("✅ Connected to database")
    
    // Initialize database tables
    if err := database.InitDB(db); err != nil {
        log.Fatal("❌ Failed to initialize database:", err)
    }
    log.Println("✅ Database initialized")
    
    // Initialize WebSocket hub
    hub := handlers.NewHub()
    go hub.Run()
    log.Println("✅ WebSocket hub started")
    
    // Create Gin router
    r := gin.Default()
    
    // CORS configuration
    allowedOrigins := getEnv("ALLOWED_ORIGINS", "http://localhost:3000")
    r.Use(cors.New(cors.Config{
        AllowOrigins:     []string{allowedOrigins},
        AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
        AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
        AllowCredentials: true,
    }))
    
    // Static file serving
    uploadDir := getEnv("UPLOAD_DIR", "./uploads")
    r.Static("/uploads", uploadDir)
    
    // Initialize handlers
    authHandler := &handlers.AuthHandler{DB: db}
    eventHandler := &handlers.EventHandler{DB: db}
    projectHandler := &handlers.ProjectHandler{DB: db}
    todoHandler := &handlers.TodoHandler{DB: db}
    meetingHandler := &handlers.MeetingHandler{DB: db}
    fileHandler := &handlers.FileHandler{UploadDir: uploadDir}
    notificationHandler := &handlers.NotificationHandler{DB: db, Hub: hub}
    analyticsHandler := &handlers.AnalyticsHandler{DB: db}
    
    // API routes
    api := r.Group("/api")
    {
        // Public routes
        api.POST("/auth/register", authHandler.Register)
        api.POST("/auth/login", authHandler.Login)
        
        // Protected routes
        jwtSecret := getEnv("JWT_SECRET", "default-secret-key")
        protected := api.Group("/")
        protected.Use(middleware.AuthMiddleware(jwtSecret))
        {
            // Auth
            protected.GET("/auth/me", authHandler.GetMe)
            protected.PUT("/auth/profile", authHandler.UpdateProfile)
            
            // Events
            protected.GET("/events", eventHandler.GetEvents)
            protected.POST("/events", eventHandler.CreateEvent)
            protected.GET("/events/:id", eventHandler.GetEvent)
            protected.PUT("/events/:id", eventHandler.UpdateEvent)
            protected.DELETE("/events/:id", eventHandler.DeleteEvent)
            protected.POST("/events/:id/join", eventHandler.JoinEvent)
            protected.POST("/events/:id/leave", eventHandler.LeaveEvent)
            protected.GET("/calendar/events", eventHandler.GetCalendarEvents)
            
            // Projects
            protected.GET("/projects", projectHandler.GetProjects)
            protected.POST("/projects", projectHandler.CreateProject)
            protected.GET("/projects/:id", projectHandler.GetProject)
            protected.PUT("/projects/:id", projectHandler.UpdateProject)
            protected.DELETE("/projects/:id", projectHandler.DeleteProject)
            protected.GET("/projects/:id/members", projectHandler.GetProjectMembers)
            protected.POST("/projects/:id/members", projectHandler.AddProjectMember)
            protected.DELETE("/projects/:id/members/:userId", projectHandler.RemoveProjectMember)
            protected.GET("/projects/:id/files", fileHandler.GetProjectFiles)
            
            // Todos
            protected.GET("/todos", todoHandler.GetTodos)
            protected.POST("/todos", todoHandler.CreateTodo)
            protected.PUT("/todos/:id", todoHandler.UpdateTodo)
            protected.DELETE("/todos/:id", todoHandler.DeleteTodo)
            protected.GET("/projects/:id/todos", todoHandler.GetProjectTodos)
            
            // Meetings
            protected.GET("/meetings", meetingHandler.GetMeetings)
            protected.POST("/meetings", meetingHandler.CreateMeeting)
            protected.GET("/meetings/:id", meetingHandler.GetMeeting)
            protected.PUT("/meetings/:id", meetingHandler.UpdateMeeting)
            protected.DELETE("/meetings/:id", meetingHandler.DeleteMeeting)
            protected.GET("/projects/:id/meetings", meetingHandler.GetProjectMeetings)
            protected.GET("/meetings/:id/messages", meetingHandler.GetMeetingMessages)
            
            // Files
            protected.POST("/files/upload", fileHandler.UploadFile)
            protected.GET("/files/:filename", fileHandler.DownloadFile)
            protected.DELETE("/files/:filename", fileHandler.DeleteFile)
            
            // Notifications
            protected.GET("/notifications", notificationHandler.GetNotifications)
            protected.PUT("/notifications/:id/read", notificationHandler.MarkAsRead)
            protected.PUT("/notifications/read-all", notificationHandler.MarkAllAsRead)
            
            // Analytics
            protected.GET("/analytics/overview", analyticsHandler.GetOverview)
            protected.GET("/analytics/events", analyticsHandler.GetEventAnalytics)
            protected.GET("/analytics/projects", analyticsHandler.GetProjectAnalytics)
            
            // Users
            protected.GET("/users/search", authHandler.SearchUsers)
            protected.GET("/users/:id", authHandler.GetUser)
        }
        
        // WebSocket
        r.GET("/ws/:roomId", func(c *gin.Context) {
            handlers.ServeWS(hub, c)
        })
    }
    
    // Health check
    r.GET("/health", func(c *gin.Context) {
        c.JSON(200, gin.H{"status": "ok"})
    })
    
    // Start server
    port := getEnv("PORT", "8080")
    log.Printf("🚀 Server starting on :%s", port)
    log.Printf("📡 API available at http://localhost:%s/api", port)
    log.Printf("🔌 WebSocket available at ws://localhost:%s/ws", port)
    
    if err := r.Run(":" + port); err != nil {
        log.Fatal("❌ Failed to start server:", err)
    }
}

func getEnv(key, defaultValue string) string {
    if value := os.Getenv(key); value != "" {
        return value
    }
    return defaultValue
}