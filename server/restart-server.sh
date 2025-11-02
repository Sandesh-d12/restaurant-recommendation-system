#!/bin/bash

echo "Stopping any running server processes..."
pkill -f "nest start" || true
pkill -f "node.*main.js" || true

echo "Cleaning build artifacts..."
rm -rf dist/
rm -f src/schema.gql

echo "Installing dependencies..."
npm install

echo "Building the application..."
npm run build

echo "Starting the server..."
npm run start:dev 