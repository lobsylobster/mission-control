#!/bin/bash

# Mission-Control Database Restore Script

DB_HOST="192.168.178.23"
DB_PORT="49158"
DB_NAME="missioncontrol"
DB_USER="lobsy_admin"
DB_PASS="L0bsy4u!"

BACKUP_DIR="/home/node/mission-control/backups"

echo "🔄 Mission-Control Restore"
echo "=========================="
echo ""

# List available backups
echo "Available backups:"
echo ""
ls -lh "$BACKUP_DIR"/missioncontrol_*.sql.gz 2>/dev/null | awk '{print $9, "(" $5 ")"}'

if [ $? -ne 0 ]; then
    echo "No backups found in $BACKUP_DIR"
    exit 1
fi

echo ""
echo "Enter backup filename to restore (or 'latest' for most recent):"
read -r BACKUP_CHOICE

if [ "$BACKUP_CHOICE" == "latest" ]; then
    BACKUP_FILE=$(ls -t "$BACKUP_DIR"/missioncontrol_*.sql.gz | head -1)
else
    BACKUP_FILE="$BACKUP_DIR/$BACKUP_CHOICE"
fi

if [ ! -f "$BACKUP_FILE" ]; then
    echo "❌ Backup file not found: $BACKUP_FILE"
    exit 1
fi

echo ""
echo "⚠️  WARNING: This will replace the current database!"
echo "Backup file: $BACKUP_FILE"
echo ""
read -p "Are you sure? (type 'yes' to confirm): " CONFIRM

if [ "$CONFIRM" != "yes" ]; then
    echo "Restore cancelled."
    exit 0
fi

echo ""
echo "🔄 Restoring database..."

# Drop and recreate database
PGPASSWORD=$DB_PASS psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d postgres <<EOF
DROP DATABASE IF EXISTS $DB_NAME;
CREATE DATABASE $DB_NAME;
EOF

# Restore from backup
gunzip -c "$BACKUP_FILE" | PGPASSWORD=$DB_PASS psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME

if [ $? -eq 0 ]; then
    echo "✅ Database restored successfully!"
else
    echo "❌ Restore failed!"
    exit 1
fi
