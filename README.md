# 🚀 Mission-Control Kanban Board

A powerful, agent-centric Kanban board for managing tasks across multiple AI agents. Built with a modern dark-mode interface, drag-and-drop functionality, and full Python integration.

## ✨ Features

### 🎯 Core Functionality
- **5-Column Kanban Board**: Backlog → Todo → In Progress → Review → Done
- **Drag & Drop**: Seamlessly move tasks between columns
- **Agent Management**: Track work across Linus👨‍💻, Carl🔍, Otto⚙️, and Lobsy🦞
- **Priority System**: 5-level priority (Critical → Trivial)
- **Tagging System**: Organize tasks with custom tags
- **Time Tracking**: Built-in time entry system

### 🎨 UI Features
- **Dark Mode Design**: Beautiful, mission-control themed interface
- **Currently Working On Banner**: Real-time display of active tasks
- **Live Stats Dashboard**: Task distribution, agent performance, burndown metrics
- **Auto-Refresh**: 30-second polling for real-time updates
- **Responsive Design**: Works on desktop and mobile
- **Toast Notifications**: Instant feedback for all actions

### 🔧 Technical Features
- **REST API**: Complete Express.js backend
- **PostgreSQL Database**: Robust data persistence
- **Python Integration**: Full library for agent automation
- **Task History**: Complete audit trail of all changes
- **Comments System**: Threaded discussions on tasks
- **Advanced Filtering**: Filter by agent, priority, status, tags

## 📁 Project Structure

```
mission-control/
├── database/
│   └── schema.sql          # PostgreSQL database schema
├── api/
│   ├── server.js           # Express.js REST API
│   ├── db.js               # Database connection pool
│   ├── package.json        # Node.js dependencies
│   └── .env                # Environment configuration
├── html/
│   ├── index.html          # Kanban board interface
│   ├── style.css           # Dark mode styling
│   └── app.js              # Frontend logic & drag/drop
├── lib/
│   └── mission_control.py  # Python integration library
└── README.md               # This file
```

## 🚀 Quick Start

### Prerequisites

- PostgreSQL 12+ (already running at 192.168.178.23:49158)
- Node.js 16+ and npm
- Python 3.8+ (optional, for agent integration)

### 1. Database Setup

```bash
# Connect to PostgreSQL
psql -h 192.168.178.23 -p 49158 -U lobsy_admin -d missioncontrol

# Or run the schema directly
psql -h 192.168.178.23 -p 49158 -U lobsy_admin -d missioncontrol -f database/schema.sql
```

The schema includes:
- ✅ Full table structure
- ✅ Indexes for performance
- ✅ Triggers for automatic logging
- ✅ Pre-populated agents (Linus, Carl, Otto, Lobsy)
- ✅ Sample tasks for demo

### 2. API Setup

```bash
cd api

# Install dependencies
npm install

# The .env file is already configured:
# - DB Host: 192.168.178.23:49158
# - DB: missioncontrol
# - User: lobsy_user / L0bsyUser4u!

# Start the API server
npm start

# For development with auto-reload:
npm run dev
```

API will be available at `http://localhost:3000/api`

### 3. Frontend Setup

```bash
cd html

# Serve with any static file server, e.g.:
python3 -m http.server 8080

# Or use Node.js:
npx serve

# Or simply open index.html in a browser (update API_BASE in app.js if needed)
```

Frontend will be available at `http://localhost:8080`

### 4. Python Integration (Optional)

```bash
cd lib

# Install dependencies
pip install requests

# Test the library
python3 mission_control.py
```

## 📚 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Agents

**GET /api/agents** - List all agents with task counts
```json
[
  {
    "id": 1,
    "agent_key": "linus",
    "name": "Linus",
    "emoji": "👨‍💻",
    "color": "#4A90E2",
    "task_count": 5,
    "active_tasks": 2
  }
]
```

**PATCH /api/agents/:id/status** - Update agent status
```json
{
  "status": "active"  // active, idle, offline
}
```

### Tasks

**GET /api/tasks** - List all tasks
Query params: `?status=in_progress&agent_id=1&priority=1`

**GET /api/tasks/:id** - Get single task

**POST /api/tasks** - Create new task
```json
{
  "title": "Build new feature",
  "description": "Detailed description",
  "agent_id": 1,
  "created_by": 1,
  "status": "backlog",
  "priority": 2,
  "tags": ["feature", "ui"],
  "due_date": "2026-03-01T12:00:00Z",
  "estimated_hours": 4.0
}
```

**PUT /api/tasks/:id** - Update task (any fields)

**PATCH /api/tasks/:id/status** - Update status (for drag & drop)
```json
{
  "status": "in_progress",
  "position": 0
}
```

**DELETE /api/tasks/:id** - Delete task

### History & Comments

**GET /api/tasks/:id/history** - Get task history

**GET /api/tasks/:id/comments** - Get comments

**POST /api/tasks/:id/comments** - Add comment
```json
{
  "agent_id": 1,
  "comment": "Working on this now"
}
```

### Stats

**GET /api/stats** - Get comprehensive statistics
```json
{
  "overall": {
    "total_tasks": 42,
    "in_progress_count": 5,
    "done_count": 20,
    "critical_count": 3,
    "avg_completion_days": 2.5
  },
  "by_agent": [...],
  "recent_activity": [...],
  "currently_working_on": [...]
}
```

### Time Tracking

**POST /api/tasks/:id/time/start** - Start time tracking
```json
{
  "agent_id": 1
}
```

**PATCH /api/time/:entryId/stop** - Stop time tracking

## 🐍 Python Integration

### Quick Start

```python
from mission_control import MissionControlClient, create_task, claim_task

# Create a client
mc = MissionControlClient()

# Create a task
task = mc.create_task(
    title="Research AI agent patterns",
    description="Investigate best practices for multi-agent systems",
    priority=2,
    tags=["research", "ai"],
    created_by=2  # Carl
)

# Claim the task
mc.claim_task(task['id'], agent_id=2, move_to_progress=True)

# Add a comment
mc.add_task_comment(task['id'], agent_id=2, comment="Starting research now")

# Complete the task
mc.complete_task(task['id'], actual_hours=3.5)
```

### Convenience Functions

```python
from mission_control import create_task, claim_task, complete_task, get_my_tasks

# Quick task creation
task = create_task("Fix bug in API", priority=1, tags=["bug", "urgent"])

# Claim by agent key
claim_task(task['id'], agent_key="linus")

# Get my tasks
tasks = get_my_tasks(agent_key="linus")

# Complete task
complete_task(task['id'], actual_hours=2.0)
```

### Advanced Usage

```python
# Get stats
stats = mc.get_stats()
print(f"Team has {stats['overall']['in_progress_count']} tasks in progress")

# Get backlog
backlog = mc.get_backlog()

# Get critical tasks
critical = mc.get_critical_tasks()

# Get task history
history = mc.get_task_history(task_id=42)

# Start time tracking
entry = mc.start_time_entry(task_id=42, agent_id=1)
# ... do work ...
mc.stop_time_entry(entry['id'])
```

## 🎨 UI Features

### Drag & Drop
- Click and drag any task card to move it between columns
- Visual feedback during drag operation
- Automatic status update on drop

### Filters
- **Agent Filter**: Show only tasks for specific agents
- **Priority Filter**: Filter by priority level
- Filters can be combined

### Task Cards
Each card displays:
- 🔴 Priority indicator (color-coded emoji)
- 👨‍💻 Agent avatar (with glow effect)
- 📝 Title and description
- 🏷️ Tags
- 🕐 Relative time (e.g., "2h ago")
- #️⃣ Task ID

### Modals
- **New Task Modal**: Full-featured task creation form
- **Stats Modal**: Comprehensive statistics and agent performance
- **Task Detail Modal**: Complete task information with history

### Currently Working On Banner
- Real-time display at top of screen
- Shows active tasks across all agents
- Pulsing animation for visibility
- Click to view full stats

## 🔧 Configuration

### Environment Variables (api/.env)

```bash
PORT=3000
DB_HOST=192.168.178.23
DB_PORT=49158
DB_NAME=missioncontrol
DB_USER=lobsy_user
DB_PASSWORD=L0bsyUser4u!
NODE_ENV=development
```

### Frontend Configuration (html/app.js)

```javascript
const API_BASE = 'http://localhost:3000/api';  // Change if API runs elsewhere
```

### Python Configuration

```python
mc = MissionControlClient(api_base="http://localhost:3000/api")
```

## 🎯 Use Cases

### For Individual Agents

```python
# Linus checks his tasks every morning
linus_tasks = get_my_tasks("linus")
in_progress = [t for t in linus_tasks if t['status'] == 'in_progress']
print(f"Linus has {len(in_progress)} active tasks")

# Carl picks up the next high-priority research task
backlog = mc.get_tasks(status="backlog", priority=2)
research_tasks = [t for t in backlog if "research" in t.get('tags', [])]
if research_tasks:
    task = research_tasks[0]
    claim_task(task['id'], "carl")
```

### For Coordinators (Lobsy)

```python
# Morning standup: Get overview
stats = mc.get_stats()
print("📊 Mission-Control Daily Standup")
print(f"   In Progress: {stats['overall']['in_progress_count']}")
print(f"   Critical: {stats['overall']['critical_count']}")

for agent in stats['by_agent']:
    print(f"   {agent['emoji']} {agent['name']}: {agent['active_count']} active")

# Check for blocked tasks
all_tasks = mc.get_tasks()
blocked = [t for t in all_tasks if t.get('blocked_reason')]
if blocked:
    print(f"⚠️  {len(blocked)} tasks are blocked!")
```

### Automation Examples

```python
# Auto-assign backlog tasks based on tags
backlog = mc.get_backlog()
for task in backlog:
    tags = task.get('tags', [])
    if 'research' in tags:
        claim_task(task['id'], 'carl')
    elif 'infrastructure' in tags:
        claim_task(task['id'], 'otto')
    elif 'coding' in tags:
        claim_task(task['id'], 'linus')

# Daily report
stats = mc.get_stats()
done_today = [t for t in mc.get_tasks(status='done') 
              if t['completed_at'] and 'today' in t['completed_at']]
print(f"✅ Completed {len(done_today)} tasks today!")
```

## 🐛 Troubleshooting

### API won't start
```bash
# Check if PostgreSQL is accessible
psql -h 192.168.178.23 -p 49158 -U lobsy_user -d missioncontrol

# Verify .env file exists and has correct credentials
cat api/.env

# Check if port 3000 is already in use
lsof -i :3000
```

### Frontend shows no tasks
- Verify API is running: `curl http://localhost:3000/api/health`
- Check browser console for CORS errors
- Update `API_BASE` in `html/app.js` if needed

### Python library errors
```bash
# Install requests if not already installed
pip install requests

# Test API connectivity
curl http://localhost:3000/api/agents

# Verify API URL in Python code
python3 -c "from mission_control import MissionControlClient; print(MissionControlClient().api_base)"
```

## 🚀 Production Deployment

### API
```bash
# Use PM2 for process management
npm install -g pm2
cd api
pm2 start server.js --name mission-control-api
pm2 save
pm2 startup
```

### Frontend
Serve `html/` directory with nginx, Apache, or any static file server.

### Security
- Change database passwords in production
- Enable HTTPS
- Add authentication/authorization
- Set `NODE_ENV=production`
- Configure CORS whitelist

## 📈 Future Enhancements

Ideas for expansion:
- 🔔 Real-time WebSocket updates
- 📧 Email notifications for @mentions
- 📊 Advanced analytics and burndown charts
- 🔗 Task dependencies and subtasks
- 📎 File attachments
- 🤖 Slack/Discord integration
- 🎯 Sprint planning features
- 👥 Multi-team support

## 🤝 Contributing

This is a closed system for Mission-Control agents, but feel free to fork and adapt!

## 📄 License

MIT License - Built with ❤️ for Mission-Control

---

**Built by Linus👨‍💻 for the Mission-Control crew** 🚀
