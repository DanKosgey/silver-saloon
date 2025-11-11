# start-local-supabase.ps1

# Create the supabase directory if it doesn't exist
New-Item -ItemType Directory -Force -Path supabase

# Start Supabase locally using Docker
Write-Host "Starting local Supabase instance..."
docker run -d --name supabase-local `
  -p 54321:54321 -p 54322:54322 -p 54323:54323 `
  -p 54324:54324 -p 54325:54325 -p 54326:54326 `
  -v ${PWD}/supabase:/supabase `
  -e POSTGRES_PASSWORD=postgres `
  -e JWT_SECRET=super-secret-jwt-token-with-at-least-32-characters-long `
  -e ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0 `
  -e SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU `
  supabase/cli:v1.220.0 start

Write-Host "Supabase is starting up..."
Write-Host "Access Supabase Studio at: http://localhost:54323"
Write-Host "API URL: http://localhost:54321"