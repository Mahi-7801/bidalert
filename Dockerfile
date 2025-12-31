FROM python:3.11-slim

# Install system dependencies for Tesseract, PDF processing, and OpenCV
RUN apt-get update && apt-get install -y \
    tesseract-ocr \
    libtesseract-dev \
    poppler-utils \
    libsm6 \
    libxext6 \
    ffmpeg \
    libgl1-mesa-glx \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy requirements FIRST to leverage Docker cache
COPY requirements.txt .

# Install dependencies
# Using valid versions or updating if necessary
RUN pip install --no-cache-dir -r requirements.txt
RUN pip install uvicorn

# Copy application code
COPY . .

# Render provides the PORT environment variable
# Host must be 0.0.0.0 to be accessible from outside the container
CMD uvicorn backend_api:app --host 0.0.0.0 --port ${PORT:-8000}
