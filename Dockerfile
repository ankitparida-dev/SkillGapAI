# Use Node.js base image
FROM node:18-alpine

# Install Python 3, pip, and build tools (needed for some Python packages)
RUN apk add --no-cache python3 py3-pip make g++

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
RUN pip3 install --no-cache-dir -r ml_engine/requirements.txt --break-system-packages

# Set working directory to server for the CMD
WORKDIR /app/server

# Expose port
EXPOSE 10000

# Start the Node server
CMD ["node", "server.js"]