# 🚀 Quick Start Guide

Get Mission-Control up and running in 5 minutes!

## Prerequisites Check

```bash
# PostgreSQL (already configured)
psql -h 192.168.178.23 -p 49158 -U lobsy_admin -d postgres -c '\q'

# Node.js
node -v  # Should be 16+

# Python (optional)
python3 --version  # Should be 3.8+
```

## Option 1: Automated Setup (Recommended)

```bash
cd /home/node/mission-control
./setup.sh
```

This script will:
- ✅ Create the database
- ✅ Load the schema
- ✅ Install npm dependencies
- ✅ Verify everything is ready

## Option 2: Manual Setup

### 1. Database (1 minute)

```bash
cd /home/node/mission-control
psql -h 192.168.178.23 -p 49158 -U lobsy_admin -d missioncontrol -f database/schema.sql
```

### 2. API Server (2 minutes)

```bash
cd api
npm install
npm start
```

API runs at: `http://localhost:3000`

### 3. Frontend (1 minute)

Open a new terminal:

```bash
cd html
python3 -m http.server 8080
```

Open browser: `http://localhost:8080`

### 4. Test It! (1 minute)

```bash
# Test API
curl http://localhost:3000/api/health

# Test Python library
cd lib
pip install requests
python3 mission_control.py
```

## First Steps in the UI

1. **Open the board**: Navigate to `http://localhost:8080`
2. **Create your first task**: Click "+ New Task"
3. **Drag and drop**: Move tasks between columns
4. **View stats**: Click "📊 Stats"
5. **Check active work**: See "Currently Working On" banner

## First Steps in Python

```python
from lib.mission_control import MissionControlClient, create_task

# Create a task
task = create_task(
    title="My first task!",
    description="Testing Mission-Control",
    priority=2,
    tags=["test"]
)
print(f"Created task #{task['id']}")

# Get all tasks
mc = MissionControlClient()
tasks = mc.get_tasks()
print(f"Total tasks: {len(tasks)}")
```

## Troubleshooting

### "Cannot connect to PostgreSQL"
```bash
# Verify database is accessible
psql -h 192.168.178.23 -p 49158 -U lobsy_admin -d missioncontrol
```

### "Port 3000 already in use"
```bash
# Find and kill the process
lsof -ti:3000 | xargs kill -9
```

### "No tasks showing in UI"
1. Check API is running: `curl http://localhost:3000/api/health`
2. Open browser console (F12) and check for errors
3. Verify `API_BASE` in `html/app.js` matches your API URL

## Next Steps

- 📖 Read the full [README.md](README.md)
- 🔍 Explore the [API endpoints](README.md#api-documentation)
- 🐍 Learn the [Python library](README.md#python-integration)
- 🎨 Customize the [UI styling](html/style.css)

## Daily Usage

### Starting the system

Terminal 1 (API):
```bash
cd /home/node/mission-control/api && npm start
```

Terminal 2 (Frontend):
```bash
cd /home/node/mission-control/html && python3 -m http.server 8080
```

### For production, use PM2:
```bash
cd api
pm2 start server.js --name mission-control
pm2 save
```

---

**Need help?** Check the full README.md or review the code!
