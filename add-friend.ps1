param(
  [string]$ServerUrl = "http://localhost:3000",
  [string]$From,
  [string]$To
)

$ErrorActionPreference = "Stop"

function Normalize-Handle([string]$Value) {
  return ($Value.Trim() -replace "^@", "").ToLowerInvariant()
}

$From = Normalize-Handle $From
$To = Normalize-Handle $To

if (-not $From -or -not $To) {
  throw "Both handles are required."
}

$body = @{
  from = $From
  to = $To
} | ConvertTo-Json

try {
  $result = Invoke-RestMethod `
    -Uri "$($ServerUrl.TrimEnd('/'))/api/friends" `
    -Method Post `
    -ContentType "application/json" `
    -Body $body

  Write-Host "Friend added: @$From and @$To"
  exit 0
} catch {
  $message = $_.ErrorDetails.Message
  if (-not $message) {
    $message = $_.Exception.Message
  }

  Write-Host "Could not add friend: $message" -ForegroundColor Red
  exit 1
}
