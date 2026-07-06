#!/bin/bash
set -e

REPO_DIR="/opt/PawsPath"              # root của monorepo
COMPOSE_DIR="$REPO_DIR/Paws-Path-Docker"
SERVICE="$1"   # tên SERVICE trong docker-compose.yml: backend | frontend | ai-module

if [ -z "$SERVICE" ]; then
  echo "Usage: ./deploy.sh [backend|frontend|ai-module]"
  exit 1
fi

echo ">> Pulling latest code (monorepo)..."
cd "$REPO_DIR"
git pull origin main

cd "$COMPOSE_DIR"
echo ">> Building $SERVICE image..."
docker compose build "$SERVICE"

echo ">> Restarting $SERVICE..."
docker compose up -d "$SERVICE"

echo ">> Cleaning up old images..."
docker image prune -f

echo ">> Done deploying $SERVICE."