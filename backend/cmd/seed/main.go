package main

import (
    "eventhub/internal/database"
    "log"
    "os"
    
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
    
    // Seed database
    if err := database.SeedDatabase(db); err != nil {
        log.Fatal("❌ Failed to seed database:", err)
    }
    
    log.Println("🎉 Database seeded successfully!")
}

func getEnv(key, defaultValue string) string {
    if value := os.Getenv(key); value != "" {
        return value
    }
    return defaultValue
}