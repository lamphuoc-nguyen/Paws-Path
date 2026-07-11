# Use the specified Python slim image
FROM python:3.11-slim

# Set environment variables to prevent Python from writing .pyc files and buffering stdout/stderr
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Set DEBIAN_FRONTEND to avoid annoying debconf warnings during apt-get
ENV DEBIAN_FRONTEND=noninteractive

# Install system dependencies required for Playwright/Chromium
# xvfb is included in case you need to wrap the execution in a virtual frame buffer
RUN apt-get update && apt-get install -y --no-install-recommends \
    libnss3 \
    libxss1 \
    libasound2 \
    libgbm-dev \
    libgtk-3-0 \
    xvfb \
    wget \
    gnupg \
    && rm -rf /var/lib/apt/lists/*

# Set the working directory
WORKDIR /app

# Copy dependencies file first to leverage Docker layer caching
COPY requirements.txt .

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Install Playwright browser engine for Chromium
RUN playwright install chromium
# Optionally install additional dependencies playwright might need
RUN playwright install-deps chromium

# Copy the rest of the application code
COPY . .

# Expose the ports for both the server (5001) and gateway (8005)
EXPOSE 5001 8005
