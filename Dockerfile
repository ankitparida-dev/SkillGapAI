# Use a Debian-based Node.js image instead of Alpine
FROM node:18-slim

# Install Python 3, pip, and build tools
RUN apt-get update && apt-get install -y \
    python3 \
    python3-pip \
    python3-dev \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Set working directory
WORKDIR /app

# 1. Copy the server package.json and install Node dependencies
COPY server/package*.json ./server/
RUN cd server && npm install

# 2. Copy the entire server folder
COPY server ./server

# 3. Copy the entire ml_engine folder (including your .pkl models and data)
COPY ml_engine ./ml_engine

# 4. Install Python dependencies
RUN pip3 install --no-cache-dir -r ml_engine/requirements.txt

# Set working directory to server for the CMD
WORKDIR /app/server

# Expose port
EXPOSE 10000

# Start the Node server
CMD ["node", "server.js"]