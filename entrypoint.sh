#!/bin/sh
chown -R node:node /app/public/uploads
chmod -R 755 /app/public/uploads
exec "$@"