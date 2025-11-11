# start-supabase-services.ps1

Write-Host "Starting Supabase services..."
docker-compose -f docker-compose.supabase.yml up -d

Write-Host "Waiting for services to start..."
Start-Sleep -Seconds 30

Write-Host "Supabase services started successfully!"
Write-Host "Access Supabase Studio at: http://localhost:54323"
Write-Host "Supabase API URL: http://localhost:54321"
Write-Host "PostgreSQL Database: localhost:54322"
Write-Host ""
Write-Host "Next steps:"
Write-Host "1. Copy .env.local to .env"
Write-Host "2. Run 'npm install' if you haven't already"
Write-Host "3. Run 'npm run dev' to start the application"