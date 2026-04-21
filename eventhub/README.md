# EventHub - Complete Event Management Platform

![EventHub Banner](https://via.placeholder.com/1200x400/8b5cf6/ffffff?text=EventHub+Platform)

A comprehensive event management and team collaboration platform built with modern technologies. Create, discover, and join events while leveraging powerful project management, real-time communication, and collaboration tools.

[![Go Version](https://img.shields.io/badge/Go-1.21+-00ADD8?style=flat&logo=go)](https://golang.org)
[![React Version](https://img.shields.io/badge/React-18.2+-61DAFB?style=flat&logo=react)](https://reactjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3+-3178C6?style=flat&logo=typescript)](https://www.typescriptlang.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-4169E1?style=flat&logo=postgresql)](https://www.postgresql.org)
[![Docker](https://img.shields.io/badge/Docker-24+-2496ED?style=flat&logo=docker)](https://www.docker.com)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

## 📑 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Prerequisites](#-prerequisites)
- [Quick Start](#-quick-start)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [API Documentation](#-api-documentation)
- [Project Structure](#-project-structure)
- [Database Schema](#-database-schema)
- [Testing](#-testing)
- [Deployment](#-deployment)
- [Contributing](#-contributing)
- [Troubleshooting](#-troubleshooting)
- [Roadmap](#-roadmap)
- [License](#-license)
- [Acknowledgments](#-acknowledgments)

## 🌟 Features

### Core Functionality

| Category | Features |
|----------|----------|
| **Authentication** | JWT-based auth, Registration, Login, Profile management |
| **Event Management** | Create events, Browse with filters, Join/Leave events, Categories, Location tracking |
| **Project Management** | Create projects, Team management, Progress tracking, Status workflows |
| **Task Management** | Kanban board, Priorities, Assignments, Due dates, Status tracking |
| **Real-time Chat** | WebSocket-based, Room-based chat, Typing indicators, File sharing |
| **Meeting System** | Schedule meetings, Join via link, Chat during meetings, Attendee management |
| **Calendar** | Monthly/Weekly/Daily views, Event display, Drag & drop support |
| **File Management** | Upload files, Download, Project-based organization |
| **Notifications** | Real-time alerts, Read/Unread status, Email notifications |
| **Analytics** | Dashboard metrics, Charts, Event statistics, Project progress |

### UI/UX Features

- 🎨 Beautiful purple gradient theme
- 🌙 Dark/Light mode toggle
- 📱 Fully responsive design (Mobile, Tablet, Desktop)
- ✨ Smooth animations with Framer Motion
- 📊 Interactive charts with Recharts
- 🔔 Toast notifications for user feedback
- ⌨️ Keyboard shortcuts support
- 🔍 Advanced search and filters

### Security Features

- 🔐 JWT authentication with refresh tokens
- 🔑 Password hashing with bcrypt
- 🛡️ SQL injection prevention
- 🚦 Rate limiting ready
- 🔒 CORS configuration
- ✅ Input validation with Zod
- 🛡️ XSS protection

## 🛠 Tech Stack

### Frontend

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18.2+ | UI Framework |
| TypeScript | 5.3+ | Type Safety |
| Vite | 5.0+ | Build Tool |
| Tailwind CSS | 3.3+ | Styling |
| Framer Motion | 10.16+ | Animations |
| Recharts | 2.10+ | Charts |
| React Router | 6.21+ | Routing |
| Socket.IO Client | 4.5+ | WebSocket |
| Axios | 1.6+ | HTTP Client |
| React Hook Form | 7.48+ | Form Management |
| Zod | 3.22+ | Validation |
| Zustand | 4.4+ | State Management |

### Backend

| Technology | Version | Purpose |
|------------|---------|---------|
| Go | 1.21+ | Backend Language |
| Gin | 1.9+ | Web Framework |
| JWT | 5.2+ | Authentication |
| Gorilla WebSocket | 1.5+ | WebSocket |
| PostgreSQL Driver | 1.10+ | Database Driver |
| Bcrypt | Latest | Password Hashing |
| UUID | 1.5+ | ID Generation |

### Database & Infrastructure

| Technology | Version | Purpose |
|------------|---------|---------|
| PostgreSQL | 15+ | Primary Database |
| Docker | 24+ | Containerization |
| Docker Compose | 2.20+ | Orchestration |
| Nginx | Alpine | Reverse Proxy |

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              Client (Browser)                            │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐    │
│  │   React     │  │  Tailwind   │  │   Socket.IO │  │   Axios     │    │
│  │  Components │  │    CSS      │  │   Client    │  │   HTTP      │    │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘    │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                    HTTP/HTTPS │ WebSocket
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                           Nginx Reverse Proxy                            │
│                     (Load Balancing & Static Assets)                      │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                           Go Backend (Gin)                               │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │                         Middleware Layer                           │  │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────┐ │  │
│  │  │   CORS   │ │   Auth   │ │  Logger  │ │ RateLimit│ │ Recover│ │  │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └────────┘ │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │                         Handlers Layer                             │  │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────┐ │  │
│  │  │   Auth   │ │  Events  │ │ Projects │ │  Todos   │ │Meetings│ │  │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └────────┘ │  │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐            │  │
│  │  │WebSocket │ │  Files   │ │Analytics │ │   Users  │            │  │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘            │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │                    WebSocket Hub (Gorilla)                         │  │
│  │         Room Management │ Message Broadcasting │ Presence          │  │
│  └──────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                         PostgreSQL Database                              │
│  ┌────────┐ ┌────────┐ ┌─────────┐ ┌────────┐ ┌─────────┐ ┌─────────┐ │
│  │ users  │ │ events │ │projects │ │ todos  │ │meetings │ │messages │ │
│  └────────┘ └────────┘ └─────────┘ └────────┘ └─────────┘ └─────────┘ │
│  ┌─────────────┐ ┌──────────────┐ ┌─────────────┐ ┌──────────────┐     │
│  │event_attend │ │project_member│ │meeting_attend│ │ notifications │     │
│  └─────────────┘ └──────────────┘ └─────────────┘ └──────────────┘     │
└─────────────────────────────────────────────────────────────────────────┘
```

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

### Required Software

| Software | Minimum Version | Installation Link |
|----------|-----------------|-------------------|
| **Go** | 1.21+ | [Download Go](https://golang.org/dl/) |
| **Node.js** | 18+ | [Download Node.js](https://nodejs.org/) |
| **npm** or **yarn** | Latest | Comes with Node.js |
| **PostgreSQL** | 15+ | [Download PostgreSQL](https://www.postgresql.org/download/) |
| **Docker** | 24+ | [Download Docker](https://www.docker.com/products/docker-desktop) |
| **Docker Compose** | 2.20+ | Comes with Docker Desktop |
| **Git** | 2.30+ | [Download Git](https://git-scm.com/downloads) |
| **Make** | Latest | `apt-get install make` (Linux) / `brew install make` (macOS) |

### Optional Tools

- **Postman** or **Insomnia** - API Testing
- **DBeaver** or **pgAdmin** - Database Management
- **VS Code** or **GoLand** - IDE

## 🚀 Quick Start

The fastest way to get EventHub running is using Docker Compose:

```bash
# 1. Clone the repository
git clone https://github.com/yourusername/eventhub.git
cd eventhub

# 2. Start all services with Docker Compose
docker-compose up -d

# 3. Seed the database with sample data
docker-compose exec backend go run cmd/seed/main.go

# 4. Access the application
# Frontend: http://localhost
# Backend API: http://localhost:8080
# Database: localhost:5432
```

That's it! The application is now running with sample data.

### Default Test Accounts

| Email | Password | Role | Notes |
|-------|----------|------|-------|
| john.doe@example.com | password123 | Admin | Full access |
| jane.smith@example.com | password123 | User | Project manager |
| alex.wong@example.com | password123 | User | Developer |
| sarah.chen@example.com | password123 | User | Designer |
| mike.johnson@example.com | password123 | User | Marketing |

## 📦 Installation

### Manual Installation

If you prefer to run without Docker, follow these steps:

#### 1. Database Setup

```bash
# Start PostgreSQL (if using Docker for DB only)
docker-compose up -d postgres

# Or create database manually
createdb eventhub
```

#### 2. Backend Setup

```bash
cd backend

# Copy environment configuration
cp .env.example .env

# Edit .env with your database credentials
# DB_HOST=localhost
# DB_PORT=5432
# DB_USER=postgres
# DB_PASSWORD=password
# DB_NAME=eventhub

# Download dependencies
go mod download

# Run database migrations and seed
go run cmd/seed/main.go

# Start the backend server
go run cmd/main.go

# Or build and run
go build -o eventhub cmd/main.go
./eventhub
```

The backend server will start on `http://localhost:8080`.

#### 3. Frontend Setup

```bash
cd frontend

# Copy environment configuration
cp .env.example .env

# Install dependencies
npm install
# or
yarn install

# Start development server
npm run dev
# or
yarn dev
```

The frontend will start on `http://localhost:3000`.

### Using Make (Linux/macOS)

```bash
# Install all dependencies
make install

# Run database migrations
make migrate

# Seed database
make seed

# Start development servers
make dev

# Run tests
make test

# Build for production
make build
```

## ⚙️ Configuration

### Backend Environment Variables

Create a `.env` file in the `backend/` directory:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_secure_password
DB_NAME=eventhub
DB_SSLMODE=disable
DB_MAX_CONNECTIONS=25
DB_IDLE_CONNECTIONS=5

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRY=72h
JWT_REFRESH_EXPIRY=168h

# Server Configuration
PORT=8080
ALLOWED_ORIGINS=http://localhost:3000,http://localhost
GIN_MODE=debug

# File Upload
UPLOAD_DIR=./uploads
MAX_UPLOAD_SIZE=10485760
ALLOWED_FILE_TYPES=.jpg,.jpeg,.png,.gif,.pdf,.doc,.docx,.txt

# Email (Optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
EMAIL_FROM=noreply@eventhub.com

# Redis (Optional - for caching)
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0

# Logging
LOG_LEVEL=info
LOG_FORMAT=json
```

### Frontend Environment Variables

Create a `.env` file in the `frontend/` directory:

```env
# API Configuration
VITE_API_URL=http://localhost:8080/api
VITE_WS_URL=ws://localhost:8080/ws
VITE_UPLOAD_URL=http://localhost:8080/uploads

# Application
VITE_APP_NAME=EventHub
VITE_APP_VERSION=1.0.0
VITE_APP_DESCRIPTION="Event Management Platform"

# Feature Flags
VITE_ENABLE_NOTIFICATIONS=true
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_DARK_MODE=true

# Analytics (Optional)
VITE_GOOGLE_ANALYTICS_ID=UA-XXXXXXXXX-X
VITE_SENTRY_DSN=your-sentry-dsn
```

## 📚 API Documentation

### Authentication Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register a new user | No |
| POST | `/api/auth/login` | Login user | No |
| POST | `/api/auth/logout` | Logout user | Yes |
| GET | `/api/auth/me` | Get current user profile | Yes |
| PUT | `/api/auth/profile` | Update user profile | Yes |
| POST | `/api/auth/refresh` | Refresh JWT token | Yes |
| POST | `/api/auth/forgot-password` | Request password reset | No |
| POST | `/api/auth/reset-password` | Reset password | No |

### Events Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/events` | List all events (with filters) | Yes |
| POST | `/api/events` | Create a new event | Yes |
| GET | `/api/events/:id` | Get event details | Yes |
| PUT | `/api/events/:id` | Update event | Yes |
| DELETE | `/api/events/:id` | Delete event | Yes |
| POST | `/api/events/:id/join` | Join an event | Yes |
| POST | `/api/events/:id/leave` | Leave an event | Yes |
| GET | `/api/events/:id/attendees` | Get event attendees | Yes |
| GET | `/api/calendar/events` | Get calendar events | Yes |

#### Query Parameters for GET `/api/events`

| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `category` | string | Filter by category | `technology` |
| `search` | string | Search in title/description | `conference` |
| `start_date` | date | Filter by start date | `2024-01-01` |
| `end_date` | date | Filter by end date | `2024-12-31` |
| `page` | number | Page number | `1` |
| `limit` | number | Items per page | `12` |
| `sort` | string | Sort field | `start_date` |
| `order` | string | Sort order | `asc` or `desc` |

### Projects Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/projects` | List user's projects | Yes |
| POST | `/api/projects` | Create a new project | Yes |
| GET | `/api/projects/:id` | Get project details | Yes |
| PUT | `/api/projects/:id` | Update project | Yes |
| DELETE | `/api/projects/:id` | Delete project | Yes |
| GET | `/api/projects/:id/members` | Get project members | Yes |
| POST | `/api/projects/:id/members` | Add project member | Yes |
| DELETE | `/api/projects/:id/members/:userId` | Remove project member | Yes |
| GET | `/api/projects/:id/files` | Get project files | Yes |

### Todos Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/todos` | List user's todos | Yes |
| POST | `/api/todos` | Create a new todo | Yes |
| GET | `/api/todos/:id` | Get todo details | Yes |
| PUT | `/api/todos/:id` | Update todo | Yes |
| DELETE | `/api/todos/:id` | Delete todo | Yes |
| GET | `/api/projects/:id/todos` | Get project todos | Yes |
| PATCH | `/api/todos/:id/status` | Update todo status | Yes |

### Meetings Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/meetings` | List user's meetings | Yes |
| POST | `/api/meetings` | Schedule a meeting | Yes |
| GET | `/api/meetings/:id` | Get meeting details | Yes |
| PUT | `/api/meetings/:id` | Update meeting | Yes |
| DELETE | `/api/meetings/:id` | Cancel meeting | Yes |
| GET | `/api/meetings/:id/messages` | Get meeting chat history | Yes |
| GET | `/api/projects/:id/meetings` | Get project meetings | Yes |

### Files Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/files/upload` | Upload a file | Yes |
| GET | `/api/files/:filename` | Download a file | Yes |
| DELETE | `/api/files/:filename` | Delete a file | Yes |

### Notifications Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/notifications` | Get user notifications | Yes |
| PUT | `/api/notifications/:id/read` | Mark as read | Yes |
| PUT | `/api/notifications/read-all` | Mark all as read | Yes |
| DELETE | `/api/notifications/:id` | Delete notification | Yes |

### Analytics Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/analytics/overview` | Get dashboard overview | Yes |
| GET | `/api/analytics/events` | Get event analytics | Yes |
| GET | `/api/analytics/projects` | Get project analytics | Yes |
| GET | `/api/analytics/tasks` | Get task analytics | Yes |

### WebSocket Events

| Event | Direction | Description | Payload |
|-------|-----------|-------------|---------|
| `connect` | Client → Server | Establish connection | - |
| `disconnect` | Client → Server | Close connection | - |
| `message` | Bidirectional | Chat message | `{ roomId, content, type }` |
| `typing` | Client → Server | User typing indicator | `{ roomId }` |
| `user_typing` | Server → Client | Typing notification | `{ roomId, userId, username }` |
| `join_room` | Client → Server | Join chat room | `roomId` |
| `leave_room` | Client → Server | Leave chat room | `roomId` |
| `user_joined` | Server → Client | User joined room | `{ roomId, userId, username }` |
| `user_left` | Server → Client | User left room | `{ roomId, userId, username }` |
| `notification` | Server → Client | New notification | `Notification` object |

### Example API Requests

#### Register User
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "newuser@example.com",
    "username": "newuser",
    "password": "securepassword",
    "full_name": "New User"
  }'
```

#### Login
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@example.com",
    "password": "password123"
  }'
```

#### Create Event (with JWT)
```bash
curl -X POST http://localhost:8080/api/events \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My New Event",
    "description": "This is a test event",
    "category": "technology",
    "start_date": "2024-06-01T10:00:00Z",
    "end_date": "2024-06-01T18:00:00Z",
    "location": "San Francisco, CA",
    "max_attendees": 100
  }'
```

## 📁 Project Structure

```
eventhub/
├── backend/
│   ├── cmd/
│   │   ├── main.go                 # Application entry point
│   │   └── seed/
│   │       └── main.go             # Database seeding script
│   ├── internal/
│   │   ├── handlers/               # HTTP request handlers
│   │   │   ├── auth.go             # Authentication handlers
│   │   │   ├── events.go           # Event management handlers
│   │   │   ├── projects.go         # Project management handlers
│   │   │   ├── todos.go            # Task management handlers
│   │   │   ├── meetings.go         # Meeting management handlers
│   │   │   ├── websocket.go        # WebSocket handlers
│   │   │   ├── files.go            # File upload handlers
│   │   │   ├── notifications.go    # Notification handlers
│   │   │   └── analytics.go        # Analytics handlers
│   │   ├── models/                 # Data models
│   │   │   └── models.go
│   │   ├── middleware/             # HTTP middleware
│   │   │   └── auth.go             # JWT authentication middleware
│   │   ├── database/               # Database operations
│   │   │   ├── db.go               # Database connection & initialization
│   │   │   └── seed.go             # Database seeding logic
│   │   └── websocket/              # WebSocket hub
│   │       └── hub.go              # Connection hub & room management
│   ├── pkg/                        # Public packages
│   │   ├── utils/                  # Utility functions
│   │   └── validator/              # Custom validators
│   ├── uploads/                    # Uploaded files storage
│   ├── logs/                       # Application logs
│   ├── .env                        # Environment variables
│   ├── .env.example                # Example environment file
│   ├── Dockerfile                  # Backend Docker configuration
│   ├── go.mod                      # Go module definition
│   ├── go.sum                      # Go module checksums
│   └── Makefile                    # Backend Makefile
│
├── frontend/
│   ├── public/                     # Static assets
│   │   ├── vite.svg
│   │   └── favicon.ico
│   ├── src/
│   │   ├── components/             # Reusable React components
│   │   │   ├── Layout.tsx          # Main layout wrapper
│   │   │   ├── Sidebar.tsx         # Navigation sidebar
│   │   │   ├── Header.tsx          # Top header bar
│   │   │   ├── PrivateRoute.tsx    # Protected route wrapper
│   │   │   ├── ChatRoom.tsx        # Real-time chat component
│   │   │   ├── FileUpload.tsx      # File upload component
│   │   │   ├── NotificationBell.tsx # Notification bell
│   │   │   └── AnalyticsCharts.tsx # Chart components
│   │   ├── pages/                  # Page components
│   │   │   ├── Login.tsx           # Login page
│   │   │   ├── Register.tsx        # Registration page
│   │   │   ├── Dashboard.tsx       # Dashboard page
│   │   │   ├── Events.tsx          # Events list page
│   │   │   ├── EventDetails.tsx    # Event details page
│   │   │   ├── Projects.tsx        # Projects list page
│   │   │   ├── ProjectDetails.tsx  # Project details page
│   │   │   ├── Meetings.tsx        # Meetings list page
│   │   │   ├── MeetingRoom.tsx     # Meeting room page
│   │   │   ├── Todos.tsx           # Tasks page
│   │   │   ├── Calendar.tsx        # Calendar page
│   │   │   ├── Profile.tsx         # User profile page
│   │   │   ├── Settings.tsx        # Settings page
│   │   │   ├── Analytics.tsx       # Analytics page
│   │   │   └── Notifications.tsx   # Notifications page
│   │   ├── contexts/               # React contexts
│   │   │   ├── AuthContext.tsx     # Authentication context
│   │   │   ├── ThemeContext.tsx    # Theme context
│   │   │   ├── NotificationContext.tsx # Notifications context
│   │   │   └── WebSocketContext.tsx # WebSocket context
│   │   ├── services/               # API services
│   │   │   ├── api.ts              # Axios API client
│   │   │   ├── websocket.ts        # WebSocket service
│   │   │   └── fileUpload.ts       # File upload service
│   │   ├── hooks/                  # Custom React hooks
│   │   │   ├── useAuth.ts
│   │   │   ├── useWebSocket.ts
│   │   │   └── useNotifications.ts
│   │   ├── types/                  # TypeScript type definitions
│   │   │   └── index.ts
│   │   ├── utils/                  # Utility functions
│   │   │   ├── helpers.ts
│   │   │   └── constants.ts
│   │   ├── styles/                 # Global styles
│   │   │   └── globals.css
│   │   ├── App.tsx                 # Main App component
│   │   ├── main.tsx                # Application entry point
│   │   └── index.css               # Tailwind CSS entry
│   ├── .env                        # Environment variables
│   ├── .env.example                # Example environment file
│   ├── Dockerfile                  # Frontend Docker configuration
│   ├── nginx.conf                  # Nginx configuration
│   ├── package.json                # npm dependencies
│   ├── tailwind.config.js          # Tailwind CSS configuration
│   ├── postcss.config.js           # PostCSS configuration
│   ├── vite.config.ts              # Vite configuration
│   ├── tsconfig.json               # TypeScript configuration
│   ├── tsconfig.node.json          # Node TypeScript configuration
│   └── index.html                  # HTML entry point
│
├── docker-compose.yml               # Docker Compose configuration
├── docker-compose.prod.yml          # Production Docker Compose
├── .env.example                     # Root environment example
├── .gitignore                       # Git ignore rules
├── Makefile                         # Root Makefile
├── LICENSE                          # MIT License
└── README.md                        # This file
```

## 🗄 Database Schema

### Entity Relationship Diagram

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│    users    │────<│    events   │────<│event_attend │
│             │     │             │     │             │
│ id          │     │ id          │     │ event_id    │
│ email       │     │ title       │     │ user_id     │
│ username    │     │ description │     │ status      │
│ password    │     │ category    │     │ created_at  │
│ full_name   │     │ start_date  │     └─────────────┘
│ avatar      │     │ end_date    │
│ bio         │     │ location    │
│ location    │     │ organizer_id│──┐
│ website     │     │ max_attend  │  │
│ created_at  │     │ image_url   │  │
│ updated_at  │     │ created_at  │  │
└─────────────┘     │ updated_at  │  │
        │           └─────────────┘  │
        │                            │
        │           ┌─────────────┐  │
        │           │  projects   │  │
        │           │             │  │
        │           │ id          │  │
        │           │ name        │  │
        │           │ description │  │
        ├──────────<│ owner_id    │<─┘
        │           │ status      │
        │           │ start_date  │
        │           │ end_date    │
        │           │ created_at  │
        │           │ updated_at  │
        │           └─────────────┘
        │                  │
        │                  │
        ▼                  ▼
┌─────────────┐     ┌─────────────┐
│    todos    │     │  meetings   │
│             │     │             │
│ id          │     │ id          │
│ title       │     │ title       │
│ description │     │ description │
│ project_id  │──┐  │ project_id  │──┐
│ assigned_to │──┼─>│ host_id     │──┼─┐
│ created_by  │──┘  │ start_time  │  │ │
│ status      │     │ end_time    │  │ │
│ priority    │     │ meeting_link│  │ │
│ due_date    │     │ status      │  │ │
│ created_at  │     │ created_at  │  │ │
│ updated_at  │     │ updated_at  │  │ │
└─────────────┘     └─────────────┘  │ │
                           │         │ │
                           ▼         │ │
                    ┌─────────────┐ │ │
                    │meeting_attend│ │ │
                    │             │ │ │
                    │ meeting_id  │ │ │
                    │ user_id     │<┘ │
                    │ status      │   │
                    │ created_at  │   │
                    └─────────────┘   │
                                      │
                    ┌─────────────┐   │
                    │project_member│   │
                    │             │   │
                    │ project_id  │   │
                    │ user_id     │<──┘
                    │ role        │
                    │ created_at  │
                    └─────────────┘
```

### Tables Description

| Table | Description | Key Fields |
|-------|-------------|------------|
| `users` | User accounts | id, email, username |
| `events` | Event information | id, title, organizer_id |
| `event_attendees` | Event attendance | event_id, user_id |
| `projects` | Project information | id, name, owner_id |
| `project_members` | Project team members | project_id, user_id, role |
| `todos` | Task management | id, project_id, assigned_to |
| `meetings` | Scheduled meetings | id, host_id, start_time |
| `meeting_attendees` | Meeting participants | meeting_id, user_id |
| `files` | Uploaded files | id, project_id, uploaded_by |
| `messages` | Chat messages | id, room_id, user_id |
| `notifications` | User notifications | id, user_id, read |

## 🧪 Testing

### Backend Tests

```bash
cd backend

# Run all tests
go test ./...

# Run tests with coverage
go test -cover ./...

# Generate coverage report
go test -coverprofile=coverage.out ./...
go tool cover -html=coverage.out

# Run specific package tests
go test ./internal/handlers/...

# Run tests with verbose output
go test -v ./...
```

### Frontend Tests

```bash
cd frontend

# Run unit tests
npm test
# or
yarn test

# Run tests with coverage
npm test -- --coverage

# Run tests in watch mode
npm test -- --watch

# Run E2E tests (if configured)
npm run test:e2e
```

### API Testing with Postman

Import the Postman collection:
```bash
# Collection is available at
./docs/postman/EventHub-API-Collection.json
```

## 🚢 Deployment

### Docker Deployment (Recommended)

#### Development Environment

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

#### Production Environment

```bash
# Build and start production services
docker-compose -f docker-compose.prod.yml up -d --build

# Scale services
docker-compose -f docker-compose.prod.yml up -d --scale backend=3

# View logs
docker-compose -f docker-compose.prod.yml logs -f

# Stop services
docker-compose -f docker-compose.prod.yml down
```

### Manual Deployment

#### Backend Deployment

```bash
cd backend

# Build for production
go build -ldflags="-s -w" -o eventhub cmd/main.go

# Run with systemd (Linux)
sudo cp eventhub /usr/local/bin/
sudo cp eventhub.service /etc/systemd/system/
sudo systemctl enable eventhub
sudo systemctl start eventhub

# Or run with supervisor
sudo cp eventhub.conf /etc/supervisor/conf.d/
sudo supervisorctl reread
sudo supervisorctl update
```

#### Frontend Deployment

```bash
cd frontend

# Build for production
npm run build
# or
yarn build

# Serve with Nginx
sudo cp -r dist/* /var/www/html/

# Or use serve
npx serve -s dist -l 3000
```

### Cloud Deployment

#### Deploy to AWS (EC2)

```bash
# 1. Launch EC2 instance (Ubuntu 22.04)
# 2. SSH into instance
ssh -i your-key.pem ubuntu@your-instance-ip

# 3. Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# 4. Clone repository
git clone https://github.com/yourusername/eventhub.git
cd eventhub

# 5. Start services
docker-compose -f docker-compose.prod.yml up -d

# 6. Configure security group to allow ports 80, 443, 8080
```

#### Deploy to DigitalOcean (Droplet)

```bash
# 1. Create Droplet with Docker pre-installed
# 2. SSH into droplet
ssh root@your-droplet-ip

# 3. Clone and deploy
git clone https://github.com/yourusername/eventhub.git
cd eventhub
docker-compose -f docker-compose.prod.yml up -d
```

### SSL/TLS Configuration (Let's Encrypt)

```bash
# Install Certbot
sudo apt-get update
sudo apt-get install certbot python3-certbot-nginx

# Obtain certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal
sudo certbot renew --dry-run
```

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guidelines](CONTRIBUTING.md).

### Development Workflow

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Make your changes**
   - Write clean, documented code
   - Follow the existing code style
   - Add tests for new features
4. **Commit your changes**
   ```bash
   git commit -m 'feat: add amazing feature'
   ```
   We follow [Conventional Commits](https://www.conventionalcommits.org/):
   - `feat:` New feature
   - `fix:` Bug fix
   - `docs:` Documentation
   - `style:` Code style
   - `refactor:` Code refactoring
   - `test:` Tests
   - `chore:` Maintenance
5. **Push to your fork**
   ```bash
   git push origin feature/amazing-feature
   ```
6. **Open a Pull Request**

### Code Style

- **Go**: Follow [Effective Go](https://golang.org/doc/effective_go)
- **TypeScript/React**: Follow [Airbnb Style Guide](https://github.com/airbnb/javascript)
- Run linters before committing:
  ```bash
  # Backend
  go fmt ./...
  go vet ./...
  golint ./...
  
  # Frontend
  npm run lint
  npm run format
  ```

## 🔧 Troubleshooting

### Common Issues

#### Database Connection Failed

```bash
# Check if PostgreSQL is running
docker ps | grep postgres
# or
sudo systemctl status postgresql

# Check logs
docker logs eventhub-db

# Verify credentials in .env file
cat backend/.env
```

#### WebSocket Connection Issues

```bash
# Check if WebSocket server is running
curl -i -N -H "Connection: Upgrade" -H "Upgrade: websocket" \
  -H "Sec-WebSocket-Version: 13" \
  -H "Sec-WebSocket-Key: test" \
  http://localhost:8080/ws/test

# Check browser console for WebSocket errors
```

#### File Upload Fails

```bash
# Check upload directory permissions
ls -la backend/uploads/
chmod 755 backend/uploads/

# Check max upload size in .env
MAX_UPLOAD_SIZE=10485760
```

#### Build Errors

```bash
# Clear Go module cache
go clean -modcache
go mod download

# Clear npm cache
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### Getting Help

- 📖 Check the [Wiki](https://github.com/yourusername/eventhub/wiki)
- 🐛 Report bugs on [Issues](https://github.com/yourusername/eventhub/issues)
- 💬 Join our [Discord](https://discord.gg/eventhub)
- 📧 Email: support@eventhub.com

## 🗺 Roadmap

### v1.1 (Coming Soon)
- [ ] Mobile app (React Native)
- [ ] Email notifications
- [ ] Two-factor authentication (2FA)
- [ ] Advanced search with filters
- [ ] Export data (CSV, PDF)

### v1.2
- [ ] AI-powered event recommendations
- [ ] Video conferencing integration (Zoom, Google Meet)
- [ ] Calendar sync (Google Calendar, Outlook)
- [ ] Advanced analytics dashboard
- [ ] Custom branding options

### v1.3
- [ ] Payment processing for paid events
- [ ] Multi-language support (i18n)
- [ ] White-label solution
- [ ] API rate limiting
- [ ] Audit logging

### Future
- [ ] Native mobile apps (iOS, Android)
- [ ] Offline mode support
- [ ] End-to-end encryption
- [ ] Blockchain-based event ticketing
- [ ] AI chatbot assistant

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

```
MIT License

Copyright (c) 2024 EventHub

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## 🙏 Acknowledgments

### Open Source Projects

| Project | Purpose | License |
|---------|---------|---------|
| [React](https://reactjs.org/) | UI Framework | MIT |
| [Go](https://golang.org/) | Backend Language | BSD |
| [Gin](https://gin-gonic.com/) | Web Framework | MIT |
| [PostgreSQL](https://www.postgresql.org/) | Database | PostgreSQL |
| [Tailwind CSS](https://tailwindcss.com/) | Styling | MIT |
| [Framer Motion](https://www.framer.com/motion/) | Animations | MIT |
| [Recharts](https://recharts.org/) | Charts | MIT |
| [Socket.IO](https://socket.io/) | WebSocket | MIT |
| [Docker](https://www.docker.com/) | Containerization | Apache 2.0 |

### Special Thanks

- All contributors who have helped shape EventHub
- The open-source community for amazing tools
- Our beta testers for valuable feedback
- Everyone who starred ⭐ this repository

---

## 📊 Project Stats

![GitHub Stars](https://img.shields.io/github/stars/yourusername/eventhub?style=social)
![GitHub Forks](https://img.shields.io/github/forks/yourusername/eventhub?style=social)
![GitHub Issues](https://img.shields.io/github/issues/yourusername/eventhub)
![GitHub Pull Requests](https://img.shields.io/github/issues-pr/yourusername/eventhub)
![GitHub Last Commit](https://img.shields.io/github/last-commit/yourusername/eventhub)
![GitHub Contributors](https://img.shields.io/github/contributors/yourusername/eventhub)

---

<div align="center">
  <strong>Made with ❤️ by the EventHub Team</strong>
  <br>
  <sub>© 2026 EventHub. All rights reserved.</sub>
</div>