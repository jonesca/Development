#!/bin/bash
set -e
cd "$(dirname "$0")/backend/FinanceApp.Api"
dotnet run --launch-profile http
