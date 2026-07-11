#!/bin/bash
set -e

REPO_DIR="/opt/Paws-Path"              # root của monorepo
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

if [ "$SERVICE" = "ai-module" ]; then
  echo ">> Building deepseek services..."
  docker compose build deepseek-server deepseek-gateway
  echo ">> Restarting deepseek services..."
  docker compose up -d deepseek-server deepseek-gateway
else
  echo ">> Building $SERVICE image..."
  docker compose build "$SERVICE"
  echo ">> Restarting $SERVICE..."
  docker compose up -d "$SERVICE"
fi

echo ">> Cleaning up old images..."
docker image prune -f

echo ">> Done deploying $SERVICE."