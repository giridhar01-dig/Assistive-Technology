#!/bin/sh
# AccessBridge API container entrypoint: make the uploads volume writable by
# the unprivileged `node` user, then drop privileges and start the server.
set -e
UPLOADS_DIR="${UPLOADS_DIR:-/data/uploads}"
mkdir -p "$UPLOADS_DIR"
chown -R node:node "$UPLOADS_DIR"
exec su-exec node node dist/server.js
