package models

import (
    "time"
    "encoding/json"
    
    "github.com/google/uuid"
)

type User struct {
    ID        uuid.UUID `json:"id"`
    Email     string    `json:"email"`
    Username  string    `json:"username"`
    Password  string    `json:"-"`
    FullName  string    `json:"full_name"`
    Avatar    string    `json:"avatar"`
    Bio       string    `json:"bio"`
    Location  string    `json:"location"`
    Website   string    `json:"website"`
    CreatedAt time.Time `json:"created_at"`
    UpdatedAt time.Time `json:"updated_at"`
}

type Event struct {
    ID           uuid.UUID `json:"id"`
    Title        string    `json:"title"`
    Description  string    `json:"description"`
    Category     string    `json:"category"`
    StartDate    time.Time `json:"start_date"`
    EndDate      time.Time `json:"end_date"`
    Location     string    `json:"location"`
    OrganizerID  uuid.UUID `json:"organizer_id"`
    MaxAttendees int       `json:"max_attendees"`
    ImageURL     string    `json:"image_url"`
    CreatedAt    time.Time `json:"created_at"`
    UpdatedAt    time.Time `json:"updated_at"`
}

type EventWithDetails struct {
    Event
    OrganizerName   string `json:"organizer_name"`
    OrganizerAvatar string `json:"organizer_avatar"`
    OrganizerBio    string `json:"organizer_bio"`
    OrganizerEmail  string `json:"organizer_email"`
    AttendeeCount   int    `json:"attendee_count"`
    Attendees       []User `json:"attendees"`
    IsAttending     bool   `json:"is_attending"`
}

type Project struct {
    ID          uuid.UUID `json:"id"`
    Name        string    `json:"name"`
    Description string    `json:"description"`
    OwnerID     uuid.UUID `json:"owner_id"`
    OwnerName   string    `json:"owner_name"`
    Status      string    `json:"status"`
    StartDate   time.Time `json:"start_date"`
    EndDate     time.Time `json:"end_date"`
    Progress    int       `json:"progress"`
    CreatedAt   time.Time `json:"created_at"`
    UpdatedAt   time.Time `json:"updated_at"`
}

type ProjectMember struct {
    UserID    uuid.UUID `json:"user_id"`
    FullName  string    `json:"full_name"`
    Email     string    `json:"email"`
    Avatar    string    `json:"avatar"`
    Role      string    `json:"role"`
    CreatedAt time.Time `json:"created_at"`
}

type Todo struct {
    ID           uuid.UUID  `json:"id"`
    Title        string     `json:"title"`
    Description  string     `json:"description"`
    ProjectID    uuid.UUID  `json:"project_id"`
    ProjectName  string     `json:"project_name"`
    AssignedTo   *uuid.UUID `json:"assigned_to"`
    AssigneeName string     `json:"assignee_name"`
    CreatedBy    uuid.UUID  `json:"created_by"`
    Status       string     `json:"status"`
    Priority     string     `json:"priority"`
    DueDate      time.Time  `json:"due_date"`
    CreatedAt    time.Time  `json:"created_at"`
    UpdatedAt    time.Time  `json:"updated_at"`
}

type Meeting struct {
    ID             uuid.UUID `json:"id"`
    Title          string    `json:"title"`
    Description    string    `json:"description"`
    ProjectID      uuid.UUID `json:"project_id"`
    ProjectName    string    `json:"project_name"`
    HostID         uuid.UUID `json:"host_id"`
    HostName       string    `json:"host_name"`
    StartTime      time.Time `json:"start_time"`
    EndTime        time.Time `json:"end_time"`
    MeetingLink    string    `json:"meeting_link"`
    Status         string    `json:"status"`
    AttendeesCount int       `json:"attendees_count"`
    CreatedAt      time.Time `json:"created_at"`
}

type File struct {
    ID           uuid.UUID `json:"id"`
    Name         string    `json:"name"`
    URL          string    `json:"url"`
    Size         int64     `json:"size"`
    MimeType     string    `json:"mime_type"`
    ProjectID    uuid.UUID `json:"project_id"`
    UploadedBy   uuid.UUID `json:"uploaded_by"`
    UploaderName string    `json:"uploader_name"`
    CreatedAt    time.Time `json:"created_at"`
}

type Message struct {
    ID        uuid.UUID `json:"id"`
    RoomID    string    `json:"room_id"`
    UserID    uuid.UUID `json:"user_id"`
    Username  string    `json:"username"`
    Content   string    `json:"content"`
    Type      string    `json:"type"`
    FileURL   string    `json:"file_url,omitempty"`
    FileName  string    `json:"file_name,omitempty"`
    CreatedAt time.Time `json:"created_at"`
}

type Notification struct {
    ID        uuid.UUID       `json:"id"`
    UserID    uuid.UUID       `json:"user_id"`
    Title     string          `json:"title"`
    Message   string          `json:"message"`
    Type      string          `json:"type"`
    Read      bool            `json:"read"`
    Data      json.RawMessage `json:"data,omitempty"`
    CreatedAt time.Time       `json:"created_at"`
}

type AnalyticsOverview struct {
    TotalEvents      int `json:"total_events"`
    TotalProjects    int `json:"total_projects"`
    TotalUsers       int `json:"total_users"`
    TotalTodos       int `json:"total_todos"`
    CompletedTodos   int `json:"completed_todos"`
    UpcomingMeetings int `json:"upcoming_meetings"`
}