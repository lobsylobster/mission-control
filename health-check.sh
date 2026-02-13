#!/bin/bash

# Mission-Control Health Check Script
# Verifies all components are running correctly

API_URL="http://localhost:3000/api"
FRONTEND_URL="http://localhost:8080"

echo "🏥 Mission-Control Health Check"
echo "================================"
echo ""

# Check PostgreSQL
echo -n "📊 PostgreSQL... "
if PGPASSWORD=L0bsyUser4u! psql -h 192.168.178.23 -p 49158 -U lobsy_user -d missioncontrol -c '\q' 2>/dev/null; then
    echo "✅ OK"
else
    echo "❌ FAILED"
    echo "   Cannot connect to database"
fi

# Check API
echo -n "🚀 API Server... "
if curl -s -f "$API_URL/health" > /dev/null 2>&1; then
    echo "✅ OK"
    
    # Check API endpoints
    echo -n "   → /api/agents... "
    if curl -s -f "$API_URL/agents" > /dev/null 2>&1; then
        echo "✅"
    else
        echo "❌"
    fi
    
    echo -n "   → /api/tasks... "
    if curl -s -f "$API_URL/tasks" > /dev/null 2>&1; then
        echo "✅"
    else
        echo "❌"
    fi
    
    echo -n "   → /api/stats... "
    if curl -s -f "$API_URL/stats" > /dev/null 2>&1; then
        echo "✅"
    else
        echo "❌"
    fi
else
    echo "❌ FAILED"
    echo "   API not responding at $API_URL"
    echo "   Start with: cd api && npm start"
fi

# Check Frontend
echo -n "🌐 Frontend... "
if curl -s -f "$FRONTEND_URL" > /dev/null 2>&1; then
    echo "✅ OK"
else
    echo "⚠️  NOT RUNNING"
    echo "   Start with: cd html && python3 -m http.server 8080"
fi

# Check Python library
echo -n "🐍 Python Library... "
if python3 -c "import sys; sys.path.insert(0, 'lib'); from mission_control import MissionControlClient" 2>/dev/null; then
    echo "✅ OK"
else
    echo "⚠️  Import failed"
    echo "   Install with: cd lib && pip install -r requirements.txt"
fi

# Get system stats if API is up
if curl -s -f "$API_URL/health" > /dev/null 2>&1; then
    echo ""
    echo "📊 Current Stats:"
    curl -s "$API_URL/stats" | python3 -c "
import sys, json
try:
    data = json.load(sys.stdin)
    print(f\"   Total Tasks: {data['overall']['total_tasks']}\")
    print(f\"   In Progress: {data['overall']['in_progress_count']}\")
    print(f\"   Completed: {data['overall']['done_count']}\")
    print(f\"   Critical: {data['overall']['critical_count']}\")
except:
    pass
"
fi

echo ""
echo "================================"
echo "Health check complete!"
