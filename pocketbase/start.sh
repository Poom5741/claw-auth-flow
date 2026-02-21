#!/bin/bash

# ClawSwift PocketBase Start Script

# Set environment variables
export FRONTEND_URL="${FRONTEND_URL:-http://localhost:3000}"

# Start PocketBase
echo "Starting PocketBase..."
echo "Frontend URL: $FRONTEND_URL"

./pocketbase serve --http="0.0.0.0:8090"
