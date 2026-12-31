#!/bin/sh
set -eu

cd /app
uvicorn ml_engine.service:app --host 127.0.0.1 --port 8000 &
ML_PID=$!
NODE_PID=

shutdown() {
  if [ -n "$NODE_PID" ]; then
    kill -TERM "$NODE_PID" 2>/dev/null || true
  fi
  kill -TERM "$ML_PID" 2>/dev/null || true
  if [ -n "$NODE_PID" ]; then
    wait "$NODE_PID" 2>/dev/null || true
  fi
  wait "$ML_PID" 2>/dev/null || true
}

trap shutdown EXIT
trap 'exit 0' INT TERM

python -c '
import json
import time
import urllib.request

for attempt in range(90):
    try:
        with urllib.request.urlopen("http://127.0.0.1:8000/health", timeout=2) as response:
            health = json.load(response)
            if response.status == 200 and health.get("models_loaded"):
                break
        time.sleep(1)
    except OSError:
        time.sleep(1)
    except ValueError:
        time.sleep(1)
else:
    raise SystemExit("FastAPI ML service did not become healthy within 90 seconds.")
'

cd /app/server
node server.js &
NODE_PID=$!
wait "$NODE_PID"
