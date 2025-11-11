# Running with Local Supabase

This guide explains how to run the application with a local Supabase instance using Docker.

## Prerequisites

1. Docker Desktop installed and running
2. Node.js 18+ installed

## Option 1: Run Supabase and App Separately

### 1. Start Local Supabase

```bash
# On Windows (PowerShell)
.\start-local-supabase.ps1

# On macOS/Linux
./start-local-supabase.sh
```

Or manually:
```bash
docker run -d --name supabase-local \
  -p 54321:54321 -p 54322:54322 -p 54323:54323 \
  -p 54324:54324 -p 54325:54325 -p 54326:54326 \
  -v ${PWD}/supabase:/supabase \
  -e POSTGRES_PASSWORD=postgres \
  -e JWT_SECRET=super-secret-jwt-token-with-at-least-32-characters-long \
  -e ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0 \
  -e SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU \
  supabase/cli:v1.220.0 start
```

### 2. Configure Environment Variables

Copy `.env.local` to `.env`:
```bash
cp .env.local .env
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Run the Application

```bash
npm run dev
```

The application will be available at http://localhost:9003 (as configured in package.json)

## Option 2: Run Everything with Docker Compose

```bash
docker-compose -f docker-compose.full.yml up --build
```

This will start both the Supabase services and the Next.js application.

## Accessing Services

- **Application**: http://localhost:3000 (or http://localhost:9003 when running locally)
- **Supabase Studio**: http://localhost:54323
- **Supabase API**: http://localhost:54321

## Stopping Services

```bash
# Stop Supabase container
docker stop supabase-local
docker rm supabase-local

# Or if using docker-compose
docker-compose -f docker-compose.full.yml down
```