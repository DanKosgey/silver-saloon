# stop-supabase-services.ps1

Write-Host "Stopping Supabase services..."
docker-compose -f docker-compose.supabase.yml down

Write-Host "Supabase services stopped successfully!"