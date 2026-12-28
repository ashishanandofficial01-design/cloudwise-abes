$base = "http://localhost:3000"
Write-Host "Health endpoint"
Invoke-RestMethod "$base/health"
Write-Host "Estimate endpoint"
$body = @{ users=250; template="College ERP"; storageGB=50; dataOutGB=100; osControl=$false; onCampusData=$false } | ConvertTo-Json -Depth 5
Invoke-RestMethod -Method Post -Uri "$base/api/estimate" -ContentType "application/json" -Body $body | ConvertTo-Json -Depth 8
