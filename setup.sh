#!/bin/bash

# Mission-Control Setup Script
# Automates database setup and API startup

set -e

echo "🚀 Mission-Control Setup"
echo "========================"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Database configuration
DB_HOST="192.168.178.23"
DB_PORT="49158"
DB_NAME="missioncontrol"
DB_ADMIN_USER="lobsy_admin"
DB_ADMIN_PASS="L0bsy4u!"

echo "📦 Step 1: Database Setup"
echo "-------------------------"

# Check if PostgreSQL is accessible
echo -n "Checking PostgreSQL connection... "
if PGPASSWORD=$DB_ADMIN_PASS psql -h $DB_HOST -p $DB_PORT -U $DB_ADMIN_USER -d postgres -c '\q' 2>/dev/null; then
    echo -e "${GREEN}✓${NC}"
else
    echo -e "${RED}✗${NC}"
    echo "Cannot connect to PostgreSQL at $DB_HOST:$DB_PORT"
    echo "Please verify the database is running and credentials are correct."
    exit 1
fi

# Check if database exists
echo -n "Checking if database exists... "
if PGPASSWORD=$DB_ADMIN_PASS psql -h $DB_HOST -p $DB_PORT -U $DB_ADMIN_USER -lqt 2>/dev/null | cut -d \| -f 1 | grep -qw $DB_NAME; then
    echo -e "${YELLOW}Database already exists${NC}"
    read -p "Do you want to reset the database? (y/N) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo "Dropping and recreating database..."
        PGPASSWORD=$DB_ADMIN_PASS psql -h $DB_HOST -p $DB_PORT -U $DB_ADMIN_USER -d postgres <<EOF
DROP DATABASE IF EXISTS $DB_NAME;
CREATE DATABASE $DB_NAME;
EOF
    fi
else
    echo -e "${GREEN}Creating database${NC}"
    PGPASSWORD=$DB_ADMIN_PASS psql -h $DB_HOST -p $DB_PORT -U $DB_ADMIN_USER -d postgres -c "CREATE DATABASE $DB_NAME;"
fi

# Run schema
echo -n "Loading database schema... "
if PGPASSWORD=$DB_ADMIN_PASS psql -h $DB_HOST -p $DB_PORT -U $DB_ADMIN_USER -d $DB_NAME -f database/schema.sql > /dev/null 2>&1; then
    echo -e "${GREEN}✓${NC}"
else
    echo -e "${RED}✗${NC}"
    echo "Failed to load schema. Check database/schema.sql for errors."
    exit 1
fi

echo ""
echo "📦 Step 2: API Setup"
echo "--------------------"

cd api

# Check if Node.js is installed
echo -n "Checking Node.js... "
if command -v node &> /dev/null; then
    NODE_VERSION=$(node -v)
    echo -e "${GREEN}✓${NC} ($NODE_VERSION)"
else
    echo -e "${RED}✗${NC}"
    echo "Node.js is not installed. Please install Node.js 16+ first."
    exit 1
fi

# Install dependencies
if [ ! -d "node_modules" ]; then
    echo "Installing npm dependencies..."
    npm install
else
    echo -e "${YELLOW}Dependencies already installed${NC}"
fi

echo ""
echo "✅ Setup Complete!"
echo "=================="
echo ""
echo "🚀 To start the API server:"
echo "   cd api && npm start"
echo ""
echo "🌐 To start the frontend:"
echo "   cd html && python3 -m http.server 8080"
echo "   Then open: http://localhost:8080"
echo ""
echo "🐍 To test Python integration:"
echo "   cd lib && pip install requests && python3 mission_control.py"
echo ""
echo "📚 Read README.md for full documentation"
echo ""
