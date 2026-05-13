#!/bin/bash

SERVICES=(
    "auth-service:4001/health"
    "user-service:4002/health"
    "post-service:4003/health"
    "notification-service:4004/health"
    "api-gateway:4000/health"
)

echo "Running health checks..."
echo "========================="

ALL_HEALTHY=true

for SERVICE in "${SERVICES[@]}"; do
    IFS=':' read -r NAME PORT_PATH <<< "$SERVICE"
    
    HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" --max-time 5 "http://localhost:$PORT_PATH" 2>/dev/null)
    
    if [ "$HTTP_CODE" == "200" ]; then
        echo "✅ $NAME is healthy (HTTP $HTTP_CODE)"
    else
        echo "❌ $NAME is NOT healthy (HTTP $HTTP_CODE)"
        ALL_HEALTHY=false
    fi
done

echo "========================="

if [ "$ALL_HEALTHY" = true ]; then
    echo "All services are healthy!"
    exit 0
else
    echo "Some services are unhealthy!"
    exit 1
fi
