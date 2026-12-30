FROM node:20-bookworm-slim AS node-runtime

FROM python:3.12-slim-bookworm

COPY --from=node-runtime /usr/local/ /usr/local/
ENV PATH="/opt/venv/bin:/usr/local/bin:$PATH"

RUN apt-get update && apt-get install -y --no-install-recommends \
    libgomp1 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# 1. Copy server files and install Node dependencies
COPY server/package*.json ./server/
RUN cd server && npm install

# 2. Copy the server and ml_engine folders
COPY server ./server
COPY ml_engine ./ml_engine

# 3. Create a Python 3.12 environment matching the pinned ML artifacts.
RUN python -m venv /opt/venv
RUN pip install --no-cache-dir -r ml_engine/requirements.txt

WORKDIR /app/server
EXPOSE 10000

# Start the Node server
CMD ["node", "server.js"]