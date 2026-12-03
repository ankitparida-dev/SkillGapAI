FROM node:20-slim

# Install Python, pip, and build tools
RUN apt-get update && apt-get install -y \
    python3 \
    python3-pip \
    python3-venv \
    python3-dev \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# 1. Copy server files and install Node dependencies
COPY server/package*.json ./server/
RUN cd server && npm install

# 2. Copy the server and ml_engine folders
COPY server ./server
COPY ml_engine ./ml_engine

# 3. Create a virtual environment and install Python packages inside it
RUN python3 -m venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"
RUN pip install --no-cache-dir -r ml_engine/requirements.txt

WORKDIR /app/server
EXPOSE 10000

# Start the Node server
CMD ["node", "server.js"]