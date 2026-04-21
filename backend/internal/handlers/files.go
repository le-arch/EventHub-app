package handlers

import (
    "fmt"
    "io"
    "net/http"
    "os"
    "path/filepath"
    "strconv"
    
    "github.com/gin-gonic/gin"
    "github.com/google/uuid"
)

type FileHandler struct {
    UploadDir string
}

func (h *FileHandler) UploadFile(c *gin.Context) {
    userID := c.GetString("userID")
    projectID := c.PostForm("project_id")
    
    file, header, err := c.Request.FormFile("file")
    if err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": "No file uploaded"})
        return
    }
    defer file.Close()
    
    // Create uploads directory if not exists
    if err := os.MkdirAll(h.UploadDir, 0755); err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create upload directory"})
        return
    }
    
    // Generate unique filename
    ext := filepath.Ext(header.Filename)
    filename := uuid.New().String() + ext
    filePath := filepath.Join(h.UploadDir, filename)
    
    // Save file
    out, err := os.Create(filePath)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save file"})
        return
    }
    defer out.Close()
    
    size, err := io.Copy(out, file)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save file"})
        return
    }
    
    fileURL := fmt.Sprintf("/uploads/%s", filename)
    
    c.JSON(http.StatusOK, gin.H{
        "url":      fileURL,
        "filename": header.Filename,
        "size":     size,
    })
}

func (h *FileHandler) DownloadFile(c *gin.Context) {
    filename := c.Param("filename")
    filePath := filepath.Join(h.UploadDir, filename)
    
    if _, err := os.Stat(filePath); os.IsNotExist(err) {
        c.JSON(http.StatusNotFound, gin.H{"error": "File not found"})
        return
    }
    
    c.File(filePath)
}

func (h *FileHandler) DeleteFile(c *gin.Context) {
    filename := c.Param("filename")
    filePath := filepath.Join(h.UploadDir, filename)
    
    if _, err := os.Stat(filePath); os.IsNotExist(err) {
        c.JSON(http.StatusNotFound, gin.H{"error": "File not found"})
        return
    }
    
    if err := os.Remove(filePath); err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete file"})
        return
    }
    
    c.JSON(http.StatusOK, gin.H{"message": "File deleted successfully"})
}

func (h *FileHandler) GetProjectFiles(c *gin.Context) {
    projectID := c.Param("id")
    
    // This would query the database for project files
    // For now, return empty array
    c.JSON(http.StatusOK, []interface{}{})
}