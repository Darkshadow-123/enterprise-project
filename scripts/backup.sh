#!/bin/bash

# MongoDB Backup Script
BACKUP_DIR="/backups/mongodb"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
MONGO_URI="mongodb://admin:$MONGO_ROOT_PASSWORD@mongodb:27017"

# Create backup directory
mkdir -p "$BACKUP_DIR"

echo "Starting MongoDB backup at $(date)"

# Backup each database
for DB in auth users posts notifications; do
    echo "Backing up $DB..."
    mongodump --uri="$MONGO_URI/$DB" --out="$BACKUP_DIR/$TIMESTAMP"
done

# Compress backup
tar -czf "$BACKUP_DIR/$TIMESTAMP.tar.gz" -C "$BACKUP_DIR" "$TIMESTAMP"
rm -rf "$BACKUP_DIR/$TIMESTAMP"

# Keep only last 7 days of backups
find "$BACKUP_DIR" -name "*.tar.gz" -mtime +7 -delete

echo "Backup completed at $(date)"
echo "Backup saved: $BACKUP_DIR/$TIMESTAMP.tar.gz"
