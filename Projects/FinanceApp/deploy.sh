#!/bin/bash
# Build the React app into the .NET API's wwwroot, then start the API.
# The API serves both the REST endpoints and the React frontend on port 5000.
# Access from any device on your network: http://<your-ip>:5000
set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"

echo "==> Building frontend..."
cd "$ROOT/frontend"
npm run build

echo "==> Starting backend (http://0.0.0.0:5000)..."
cd "$ROOT/backend/FinanceApp.Api"
dotnet run --launch-profile http
