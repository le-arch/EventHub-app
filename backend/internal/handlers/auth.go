package handlers

import (
    "database/sql"
    "eventhub/internal/models"
    "net/http"
    "os"
    "time"
    
    "github.com/gin-gonic/gin"
    "github.com/golang-jwt/jwt/v5"
    "github.com/google/uuid"
    "golang.org/x/crypto/bcrypt"
)

type AuthHandler struct {
    DB *sql.DB
}

func (h *AuthHandler) getJWTSecret() string {
    secret := os.Getenv("JWT_SECRET")
    if secret == "" {
        secret = "default-secret-key"
    }
    return secret
}

func (h *AuthHandler) Register(c *gin.Context) {
    var input struct {
        Email    string `json:"email" binding:"required,email"`
        Username string `json:"username" binding:"required,min=3"`
        Password string `json:"password" binding:"required,min=6"`
        FullName string `json:"full_name" binding:"required"`
    }
    
    if err := c.ShouldBindJSON(&input); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }
    
    var exists bool
    h.DB.QueryRow("SELECT EXISTS(SELECT 1 FROM users WHERE email = $1)", input.Email).Scan(&exists)
    if exists {
        c.JSON(http.StatusConflict, gin.H{"error": "Email already registered"})
        return
    }
    
    h.DB.QueryRow("SELECT EXISTS(SELECT 1 FROM users WHERE username = $1)", input.Username).Scan(&exists)
    if exists {
        c.JSON(http.StatusConflict, gin.H{"error": "Username already taken"})
        return
    }
    
    hashedPassword, err := bcrypt.GenerateFromPassword([]byte(input.Password), bcrypt.DefaultCost)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to hash password"})
        return
    }
    
    userID := uuid.New()
    query := `INSERT INTO users (id, email, username, password, full_name) 
              VALUES ($1, $2, $3, $4, $5)`
    _, err = h.DB.Exec(query, userID, input.Email, input.Username, string(hashedPassword), input.FullName)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create user"})
        return
    }
    
    token := h.generateToken(userID)
    c.JSON(http.StatusCreated, gin.H{
        "token": token,
        "user": gin.H{
            "id":        userID,
            "email":     input.Email,
            "username":  input.Username,
            "full_name": input.FullName,
        },
    })
}

func (h *AuthHandler) Login(c *gin.Context) {
    var input struct {
        Email    string `json:"email" binding:"required,email"`
        Password string `json:"password" binding:"required"`
    }
    
    if err := c.ShouldBindJSON(&input); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }
    
    var user models.User
    query := `SELECT id, email, username, password, full_name, avatar, bio, location, website 
              FROM users WHERE email = $1`
    err := h.DB.QueryRow(query, input.Email).Scan(
        &user.ID, &user.Email, &user.Username, &user.Password, &user.FullName,
        &user.Avatar, &user.Bio, &user.Location, &user.Website,
    )
    
    if err != nil {
        c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid credentials"})
        return
    }
    
    if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(input.Password)); err != nil {
        c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid credentials"})
        return
    }
    
    token := h.generateToken(user.ID)
    c.JSON(http.StatusOK, gin.H{
        "token": token,
        "user": gin.H{
            "id":        user.ID,
            "email":     user.Email,
            "username":  user.Username,
            "full_name": user.FullName,
            "avatar":    user.Avatar,
            "bio":       user.Bio,
            "location":  user.Location,
            "website":   user.Website,
        },
    })
}

func (h *AuthHandler) GetMe(c *gin.Context) {
    userID := c.GetString("userID")
    
    var user models.User
    query := `SELECT id, email, username, full_name, avatar, bio, location, website, created_at 
              FROM users WHERE id = $1`
    err := h.DB.QueryRow(query, userID).Scan(
        &user.ID, &user.Email, &user.Username, &user.FullName, &user.Avatar,
        &user.Bio, &user.Location, &user.Website, &user.CreatedAt,
    )
    
    if err != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
        return
    }
    
    c.JSON(http.StatusOK, user)
}

func (h *AuthHandler) UpdateProfile(c *gin.Context) {
    userID := c.GetString("userID")
    
    var input struct {
        FullName string `json:"full_name"`
        Bio      string `json:"bio"`
        Location string `json:"location"`
        Website  string `json:"website"`
    }
    
    if err := c.ShouldBindJSON(&input); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }
    
    query := `UPDATE users SET full_name = $1, bio = $2, location = $3, website = $4, updated_at = CURRENT_TIMESTAMP 
              WHERE id = $5`
    _, err := h.DB.Exec(query, input.FullName, input.Bio, input.Location, input.Website, userID)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update profile"})
        return
    }
    
    c.JSON(http.StatusOK, gin.H{"message": "Profile updated successfully"})
}

func (h *AuthHandler) SearchUsers(c *gin.Context) {
    query := c.Query("q")
    if query == "" {
        c.JSON(http.StatusBadRequest, gin.H{"error": "Search query required"})
        return
    }
    
    rows, err := h.DB.Query(`
        SELECT id, full_name, username, avatar 
        FROM users 
        WHERE full_name ILIKE $1 OR username ILIKE $1 
        LIMIT 10
    `, "%"+query+"%")
    
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    defer rows.Close()
    
    var users []gin.H
    for rows.Next() {
        var id uuid.UUID
        var fullName, username, avatar string
        rows.Scan(&id, &fullName, &username, &avatar)
        users = append(users, gin.H{
            "id":        id,
            "full_name": fullName,
            "username":  username,
            "avatar":    avatar,
        })
    }
    
    c.JSON(http.StatusOK, users)
}

func (h *AuthHandler) GetUser(c *gin.Context) {
    userID := c.Param("id")
    
    var user models.User
    query := `SELECT id, full_name, username, avatar, bio, location, website, created_at 
              FROM users WHERE id = $1`
    err := h.DB.QueryRow(query, userID).Scan(
        &user.ID, &user.FullName, &user.Username, &user.Avatar,
        &user.Bio, &user.Location, &user.Website, &user.CreatedAt,
    )
    
    if err != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
        return
    }
    
    c.JSON(http.StatusOK, user)
}

func (h *AuthHandler) generateToken(userID uuid.UUID) string {
    token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
        "user_id": userID.String(),
        "exp":     time.Now().Add(time.Hour * 72).Unix(),
    })
    
    tokenString, _ := token.SignedString([]byte(h.getJWTSecret()))
    return tokenString
}