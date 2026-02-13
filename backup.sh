#!/bin/bash

# Mission-Control Database Backup Script

DB_HOST="192.168.178.23"
DB_PORT="49158"
DB_NAME="missioncontrol"
DB_USER="lobsy_admin"
DB_PASS="L0bsy4u!"

BACKUP_DIR="/home/node/mission-control/backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/missioncontrol_$TIMESTAMP.sql"

# Create backup directory
mkdir -p "$BACKUP_DIR"

echo "🔄 Mission-Control Backup"
echo "========================="
echo ""
echo "Backing up to: $BACKUP_FILE"

# Perform backup
PGPASSWORD=$DB_PASS pg_dump -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME > "$BACKUP_FILE"

if [ $? -eq 0 ]; then
    # Compress backup
    gzip "$BACKUP_FILE"
    BACKUP_FILE="$BACKUP_FILE.gz"
    
    SIZE=$(du -h "$BACKUP_FILE" | cut -f1)
    echo "✅ Backup complete! ($SIZE)"
    echo ""
    
    # Keep only last 10 backups
    cd "$BACKUP_DIR"
    ls -t missioncontrol_*.sql.gz | tail -n +11 | xargs rm -f 2>/dev/null
    
    BACKUP_COUNT=$(ls -1 missioncontrol_*.sql.gz 2>/dev/null | wc -l)
    echo "📦 $BACKUP_COUNT backups stored in $BACKUP_DIR"
else
    echo "❌ Backup failed!"
    exit 1
fi
