try {
  $s = Invoke-RestMethod -Uri 'http://localhost:4000/api/status' -TimeoutSec 5
  Write-Output "STATUS: $($s.status) - $($s.service)"
  $t = Invoke-RestMethod -Uri 'http://localhost:4000/api/trips' -TimeoutSec 5
  Write-Output "TRIPS: $($t | ConvertTo-Json -Compress)"
} catch {
  Write-Output "ERROR: $($_.Exception.Message)"
}
