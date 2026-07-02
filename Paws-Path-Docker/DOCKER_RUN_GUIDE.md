# Paws-Path Docker Run Guide

This guide covers the **one-command** way to run the two main containers in `Paws-Path-Docker`:

- `postgres` database container
- `backend` Spring Boot container

## Prerequisites

- Docker Desktop installed and running
- Docker Compose available
- The `Paws-Path-Docker/.env` file configured with your Postgres values

## Start backend + db with one command

From the `Paws-Path-Docker` directory, run:

```bash
docker compose up -d
```

That single command starts both containers:

- `postgres` — PostgreSQL database
- `backend` — backend service connected to the `postgres` container

## Check status

```bash
docker compose ps
```

You should see both services running.

## View logs

```bash
docker compose logs -f backend
```

```bash
docker compose logs -f postgres
```

## Stop everything

```bash
docker compose down
```

## Notes

- Run the command inside `Paws-Path-Docker` so Docker Compose can find `docker-compose.yml` and `.env`.
- The backend connects to PostgreSQL through the Docker network using the `postgres` service name.
- Keep the Postgres values in `.env` aligned with the compose file.

## Quick checklist

- [ ] `Paws-Path-Docker/.env` exists
- [ ] Docker Desktop is running
- [ ] Run `docker compose up -d`
- [ ] Confirm `backend` and `postgres` are up with `docker compose ps`

