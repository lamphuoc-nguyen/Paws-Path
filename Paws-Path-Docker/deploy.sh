#!/bin/bash
set -e

REPO_DIR="/opt/Paws-Path"              # root của monorepo
COMPOSE_DIR="$REPO_DIR/Paws-Path-Docker"
SERVICE="$1"   # tên SERVICE trong docker-compose.yml: backend | frontend

if [ -z "$SERVICE" ]; then
  echo "Usage: ./deploy.sh [backend|frontend]"
  exit 1
fi

echo ">> Pulling latest code (monorepo)..."
cd "$REPO_DIR"
git pull origin main

cd "$COMPOSE_DIR"

if [ "$SERVICE" != "backend" ] && [ "$SERVICE" != "frontend" ]; then
  echo "Unknown service: $SERVICE (expected backend or frontend)"
  exit 1
fi

echo ">> Building $SERVICE image..."
docker compose build "$SERVICE"
echo ">> Restarting $SERVICE..."
docker compose up -d --remove-orphans "$SERVICE"

echo ">> Cleaning up old images..."
docker image prune -f

echo ">> Done deploying $SERVICE."
