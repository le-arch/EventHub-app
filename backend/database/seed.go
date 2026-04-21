package database

import (
    "database/sql"
    "fmt"
    "time"
    
    "github.com/google/uuid"
    "golang.org/x/crypto/bcrypt"
)

func SeedDatabase(db *sql.DB) error {
    fmt.Println("🌱 Seeding database...")
    
    // Sample Users
    users := []struct {
        email    string
        username string
        password string
        fullName string
        avatar   string
        bio      string
        location string
    }{
        {
            email:    "john.doe@example.com",
            username: "johndoe",
            password: "password123",
            fullName: "John Doe",
            avatar:   "https://ui-avatars.com/api/?name=John+Doe&background=a855f7&color=fff",
            bio:      "Event organizer and tech enthusiast",
            location: "San Francisco, CA",
        },
        {
            email:    "jane.smith@example.com",
            username: "janesmith",
            password: "password123",
            fullName: "Jane Smith",
            avatar:   "https://ui-avatars.com/api/?name=Jane+Smith&background=ec4899&color=fff",
            bio:      "Project manager and community builder",
            location: "New York, NY",
        },
        {
            email:    "alex.wong@example.com",
            username: "alexwong",
            password: "password123",
            fullName: "Alex Wong",
            avatar:   "https://ui-avatars.com/api/?name=Alex+Wong&background=8b5cf6&color=fff",
            bio:      "Full-stack developer and tech lead",
            location: "Seattle, WA",
        },
        {
            email:    "sarah.chen@example.com",
            username: "sarahchen",
            password: "password123",
            fullName: "Sarah Chen",
            avatar:   "https://ui-avatars.com/api/?name=Sarah+Chen&background=d946ef&color=fff",
            bio:      "UI/UX designer and creative director",
            location: "Austin, TX",
        },
        {
            email:    "mike.johnson@example.com",
            username: "mikejohnson",
            password: "password123",
            fullName: "Mike Johnson",
            avatar:   "https://ui-avatars.com/api/?name=Mike+Johnson&background=c084fc&color=fff",
            bio:      "Marketing specialist and event planner",
            location: "Chicago, IL",
        },
    }

    userIDs := make([]string, len(users))
    for i, u := range users {
        hashedPassword, _ := bcrypt.GenerateFromPassword([]byte(u.password), bcrypt.DefaultCost)
        userID := uuid.New().String()
        userIDs[i] = userID
        
        query := `INSERT INTO users (id, email, username, password, full_name, avatar, bio, location) 
                  VALUES ($1, $2, $3, $4, $5, $6, $7, $8) ON CONFLICT (email) DO NOTHING`
        _, err := db.Exec(query, userID, u.email, u.username, string(hashedPassword), u.fullName, u.avatar, u.bio, u.location)
        if err != nil {
            return fmt.Errorf("failed to insert user %s: %v", u.email, err)
        }
        fmt.Printf("✅ Created user: %s\n", u.fullName)
    }

    // Sample Events
    events := []struct {
        title        string
        description  string
        category     string
        startDate    time.Time
        endDate      time.Time
        location     string
        organizerIdx int
        maxAttendees int
        imageURL     string
    }{
        {
            title:        "Tech Conference 2024",
            description:  "Join us for the biggest tech conference of the year featuring keynote speakers, workshops, and networking opportunities.",
            category:     "technology",
            startDate:    time.Now().AddDate(0, 1, 0),
            endDate:      time.Now().AddDate(0, 1, 2),
            location:     "San Francisco, CA",
            organizerIdx: 0,
            maxAttendees: 500,
            imageURL:     "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800",
        },
        {
            title:        "Design Workshop",
            description:  "Hands-on workshop for designers of all levels. Learn the latest design tools and techniques.",
            category:     "design",
            startDate:    time.Now().AddDate(0, 0, 7),
            endDate:      time.Now().AddDate(0, 0, 7),
            location:     "New York, NY",
            organizerIdx: 3,
            maxAttendees: 50,
            imageURL:     "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800",
        },
        {
            title:        "Startup Pitch Night",
            description:  "Watch innovative startups pitch their ideas to a panel of investors and industry experts.",
            category:     "business",
            startDate:    time.Now().AddDate(0, 0, 14),
            endDate:      time.Now().AddDate(0, 0, 14),
            location:     "Austin, TX",
            organizerIdx: 1,
            maxAttendees: 100,
            imageURL:     "https://images.unsplash.com/photo-1559223607-a43c990c692c?w=800",
        },
        {
            title:        "Digital Marketing Summit",
            description:  "Learn the latest digital marketing strategies from industry leaders.",
            category:     "marketing",
            startDate:    time.Now().AddDate(0, 2, 0),
            endDate:      time.Now().AddDate(0, 2, 1),
            location:     "Chicago, IL",
            organizerIdx: 4,
            maxAttendees: 200,
            imageURL:     "https://images.unsplash.com/photo-1557838923-2985c318be48?w=800",
        },
        {
            title:        "AI & Machine Learning Expo",
            description:  "Explore the future of AI and machine learning with demonstrations and expert talks.",
            category:     "technology",
            startDate:    time.Now().AddDate(0, 1, 15),
            endDate:      time.Now().AddDate(0, 1, 17),
            location:     "Seattle, WA",
            organizerIdx: 2,
            maxAttendees: 300,
            imageURL:     "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800",
        },
    }

    eventIDs := make([]string, len(events))
    for i, e := range events {
        eventID := uuid.New().String()
        eventIDs[i] = eventID
        
        query := `INSERT INTO events (id, title, description, category, start_date, end_date, 
                   location, organizer_id, max_attendees, image_url) 
                   VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`
        _, err := db.Exec(query, eventID, e.title, e.description, e.category,
            e.startDate, e.endDate, e.location, userIDs[e.organizerIdx], e.maxAttendees, e.imageURL)
        if err != nil {
            return fmt.Errorf("failed to insert event %s: %v", e.title, err)
        }
        fmt.Printf("✅ Created event: %s\n", e.title)
    }

    // Sample Projects
    projects := []struct {
        name        string
        description string
        ownerIdx    int
        status      string
        startDate   time.Time
        endDate     time.Time
    }{
        {
            name:        "Mobile App Development",
            description: "Develop a cross-platform mobile application for event management",
            ownerIdx:    2,
            status:      "active",
            startDate:   time.Now().AddDate(0, -1, 0),
            endDate:     time.Now().AddDate(0, 2, 0),
        },
        {
            name:        "Website Redesign",
            description: "Complete overhaul of the company website with modern design and improved UX",
            ownerIdx:    3,
            status:      "active",
            startDate:   time.Now().AddDate(0, 0, -15),
            endDate:     time.Now().AddDate(0, 1, 15),
        },
        {
            name:        "Marketing Campaign Q2",
            description: "Plan and execute Q2 marketing campaigns across all channels",
            ownerIdx:    4,
            status:      "planning",
            startDate:   time.Now().AddDate(0, 0, 30),
            endDate:     time.Now().AddDate(0, 3, 0),
        },
    }

    projectIDs := make([]string, len(projects))
    for i, p := range projects {
        projectID := uuid.New().String()
        projectIDs[i] = projectID
        
        query := `INSERT INTO projects (id, name, description, owner_id, status, start_date, end_date) 
                  VALUES ($1, $2, $3, $4, $5, $6, $7)`
        _, err := db.Exec(query, projectID, p.name, p.description, userIDs[p.ownerIdx],
            p.status, p.startDate, p.endDate)
        if err != nil {
            return fmt.Errorf("failed to insert project %s: %v", p.name, err)
        }
        fmt.Printf("✅ Created project: %s\n", p.name)

        // Add project members
        for j := 0; j < len(userIDs); j++ {
            if j != p.ownerIdx {
                role := "member"
                if j == 1 {
                    role = "admin"
                }
                memberQuery := `INSERT INTO project_members (project_id, user_id, role) 
                               VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`
                db.Exec(memberQuery, projectID, userIDs[j], role)
            }
        }
    }

    // Sample Todos
    todos := []struct {
        title       string
        description string
        projectIdx  int
        assignedIdx int
        createdIdx  int
        status      string
        priority    string
        dueDate     time.Time
    }{
        {
            title:       "Design system implementation",
            description: "Implement the new design system components in the mobile app",
            projectIdx:  0,
            assignedIdx: 3,
            createdIdx:  2,
            status:      "in_progress",
            priority:    "high",
            dueDate:     time.Now().AddDate(0, 0, 7),
        },
        {
            title:       "API integration",
            description: "Integrate backend APIs for user authentication and data fetching",
            projectIdx:  0,
            assignedIdx: 2,
            createdIdx:  2,
            status:      "pending",
            priority:    "high",
            dueDate:     time.Now().AddDate(0, 0, 14),
        },
        {
            title:       "Homepage wireframes",
            description: "Create wireframes for the new homepage design",
            projectIdx:  1,
            assignedIdx: 3,
            createdIdx:  3,
            status:      "completed",
            priority:    "medium",
            dueDate:     time.Now().AddDate(0, 0, -5),
        },
        {
            title:       "SEO optimization",
            description: "Optimize website content for search engines",
            projectIdx:  1,
            assignedIdx: 4,
            createdIdx:  3,
            status:      "pending",
            priority:    "medium",
            dueDate:     time.Now().AddDate(0, 0, 20),
        },
        {
            title:       "Market research",
            description: "Conduct market research for Q2 campaign",
            projectIdx:  2,
            assignedIdx: 4,
            createdIdx:  4,
            status:      "pending",
            priority:    "low",
            dueDate:     time.Now().AddDate(0, 0, 45),
        },
        {
            title:       "Budget planning",
            description: "Create detailed budget for Q2 marketing activities",
            projectIdx:  2,
            assignedIdx: 1,
            createdIdx:  4,
            status:      "in_progress",
            priority:    "high",
            dueDate:     time.Now().AddDate(0, 0, 10),
        },
    }

    for _, t := range todos {
        todoID := uuid.New().String()
        query := `INSERT INTO todos (id, title, description, project_id, assigned_to, created_by, status, priority, due_date) 
                  VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`
        _, err := db.Exec(query, todoID, t.title, t.description, projectIDs[t.projectIdx],
            userIDs[t.assignedIdx], userIDs[t.createdIdx], t.status, t.priority, t.dueDate)
        if err != nil {
            return fmt.Errorf("failed to insert todo %s: %v", t.title, err)
        }
    }
    fmt.Printf("✅ Created %d todos\n", len(todos))

    // Sample Meetings
    meetings := []struct {
        title       string
        description string
        projectIdx  int
        hostIdx     int
        startTime   time.Time
        endTime     time.Time
    }{
        {
            title:       "Sprint Planning",
            description: "Plan the upcoming sprint tasks and priorities",
            projectIdx:  0,
            hostIdx:     2,
            startTime:   time.Now().AddDate(0, 0, 1).Add(time.Hour * 10),
            endTime:     time.Now().AddDate(0, 0, 1).Add(time.Hour * 11),
        },
        {
            title:       "Design Review",
            description: "Review the latest design updates and provide feedback",
            projectIdx:  1,
            hostIdx:     3,
            startTime:   time.Now().AddDate(0, 0, 2).Add(time.Hour * 14),
            endTime:     time.Now().AddDate(0, 0, 2).Add(time.Hour * 15),
        },
        {
            title:       "Marketing Sync",
            description: "Weekly marketing team sync to discuss progress and blockers",
            projectIdx:  2,
            hostIdx:     4,
            startTime:   time.Now().AddDate(0, 0, 3).Add(time.Hour * 9),
            endTime:     time.Now().AddDate(0, 0, 3).Add(time.Hour * 10),
        },
    }

    for _, m := range meetings {
        meetingID := uuid.New().String()
        meetingLink := fmt.Sprintf("https://meet.eventhub.com/%s", meetingID)
        query := `INSERT INTO meetings (id, title, description, project_id, host_id, start_time, end_time, meeting_link) 
                  VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`
        _, err := db.Exec(query, meetingID, m.title, m.description, projectIDs[m.projectIdx],
            userIDs[m.hostIdx], m.startTime, m.endTime, meetingLink)
        if err != nil {
            return fmt.Errorf("failed to insert meeting %s: %v", m.title, err)
        }
        fmt.Printf("✅ Created meeting: %s\n", m.title)
    }

    // Add attendees to events
    for i, eventID := range eventIDs {
        for j := 0; j < len(userIDs) && j < (i+1)*2; j++ {
            attendeeQuery := `INSERT INTO event_attendees (event_id, user_id) 
                             VALUES ($1, $2) ON CONFLICT DO NOTHING`
            db.Exec(attendeeQuery, eventID, userIDs[j])
        }
    }

    fmt.Println("🎉 Database seeded successfully!")
    return nil
}