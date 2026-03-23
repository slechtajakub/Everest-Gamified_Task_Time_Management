<img src="https://slechtajakub.cz/images/projekt_everestapp.png" width="80%" alt="Everest App Screenshot">

# Everest - Gamified Task & Time Management

A unique web application that transforms task management and time tracking into an interactive Mount Everest expedition. Complete tasks to progress through base camps, overcome challenges, and reach the summit while building productive habits.

On-line: https://www.slechtajakub.cz/everest-app/

## Project Overview

**Everest** is a gamified productivity application that reimagines how people manage their daily tasks and time. Instead of traditional to-do lists, users embark on a visual expedition journey where:

- **Tasks become expedition objectives** — Complete tasks to advance through Everest's base camps
- **Progress is visual and engaging** — Track your journey from base camp to summit
- **Time management gets rewarding** — Monitor time spent on tasks with built-in analytics
- **Habits form naturally** — Gamification mechanics encourage consistent task completion

### Development Approach

This project was built using **vibecoding methodology**
- **Human creativity** — Architecture, heroine logic, and system design
- **AI assistance** — Code syntax generation via Google AI Studio

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18 + TypeScript |
| **Backend API** | PHP (REST) |
| **Database** | MySQL 8.0+ |
| **Architecture** | Component-based with API-driven state management |

## Core Features

### Expedition System
- **Base Camps** — Progress levels from base camp to summit
- **Challenge Tracking** — Visual representation of upcoming obstacles
- **Journey Status** — Real-time altitude and expedition progress

### Task Management
- **Task Creation & Assignment** — Add tasks with priority, due date, and category
- **Task Completion** — Mark tasks complete to advance camp levels
- **Category Organization** — Organize tasks by type (work, personal, learning, etc.)

### Time Management
- **Time Logging** — Track hours spent on tasks
- **Daily Analytics** — View time distribution across tasks and categories

### Gamification Elements
- **Experience Points (XP)** — Earn XP for task completion and time investment
- **Level System** — Progress through base camps as you complete objectives
- **Achievements** — Unlock badges for reaching milestones

## Getting Started

### Prerequisites
- Node.js 16+ (Frontend)
- PHP 7.4+ (Backend)
- MySQL 8.0+

### On-line
https://www.slechtajakub.cz/everest-app/


## 📁 Project Structure

```
everest/
├── frontend/                 # React + TypeScript application
│   ├── src/
│   │   ├── components/      # Reusable React components
│   │   ├── pages/           # Page components
│   │   ├── services/        # API client and utilities
│   │   ├── hooks/           # Custom React hooks
│   │   ├── types/           # TypeScript interfaces
│   │   └── App.tsx
│   ├── public/
│   └── package.json
│
├── backend/                  # PHP REST API
│   ├── api/
│   │   ├── tasks/           # Task endpoints
│   │   ├── users/           # User endpoints
│   │   ├── time-logs/       # Time tracking endpoints
│   │   └── expeditions/     # Expedition progress endpoints
│   ├── models/              # Database models
│   ├── middleware/          # Authentication, validation
│   ├── config/              # Database configuration
│   └── migrate.php          # Database migrations
│
└── docs/                     # Documentation
    ├── API.md              # API documentation
    └── DATABASE.md         # Database schema
```

### Tasks

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/tasks` | List all user tasks |
| `POST` | `/tasks` | Create new task |
| `GET` | `/tasks/{id}` | Get task details |
| `PUT` | `/tasks/{id}` | Update task |
| `DELETE` | `/tasks/{id}` | Delete task |
| `PUT` | `/tasks/{id}/complete` | Mark task complete |

### Time Logs

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/time-logs` | Create time entry |
| `GET` | `/time-logs?date=2025-01-01` | Get time entries by date |
| `DELETE` | `/time-logs/{id}` | Delete time entry |

### Expedition Progress

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/expedition/status` | Get current expedition status |
| `GET` | `/expedition/camps` | List all base camps |
| `GET` | `/expedition/progress` | Get detailed progress data |


## Database Schema Overview

### Users Table
```sql
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(255) UNIQUE,
  email VARCHAR(255) UNIQUE,
  password_hash VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Tasks Table
```sql
CREATE TABLE tasks (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT FOREIGN KEY,
  title VARCHAR(255),
  description TEXT,
  status ENUM('pending', 'completed', 'archived'),
  priority ENUM('low', 'medium', 'high'),
  category VARCHAR(100),
  due_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Time Logs Table
```sql
CREATE TABLE time_logs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT FOREIGN KEY,
  task_id INT FOREIGN KEY,
  hours DECIMAL(5,2),
  logged_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Expedition Progress Table
```sql
CREATE TABLE expedition_progress (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT FOREIGN KEY,
  current_camp INT,
  altitude INT,
  experience_points INT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

## Known Issues & Roadmap

### Current Version (v0.1)
- ✅ Basic task CRUD operations
- ✅ Time logging functionality
- ✅ Expedition progress tracking
- 🔄 User authentication (in progress)
- 🔄 Social features (planned)

### Planned Features
- [ ] Multiplayer expeditions (team challenges)
- [ ] Mobile app (React Native)
- [ ] Advanced analytics dashboard
- [ ] Offline support

