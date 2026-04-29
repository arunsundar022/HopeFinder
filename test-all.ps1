$ErrorActionPreference = "Stop"

$HOST_URL = "http://localhost"
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host " HopeFinder Docker Smoke Tests " -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host ""

try {
    # 1. Health Checks
    Write-Host "[1/4] Testing Auth Service (Login)..." -ForegroundColor Yellow
    # Auth Service mapped to /health without the /api prefix, wait, earlier Nginx didn't expose /health at root.
    # Actually, Nginx limits paths to /api/... so /health might not be exposed through Nginx!
    # Instead, we will test the functional endpoints.
} catch {
}

# The true functional test:
try {
    Write-Host "[1/5] Testing Auth Service (Login)..." -ForegroundColor Yellow
    $login = Invoke-RestMethod -Uri "$HOST_URL/api/auth/login" -Method POST -ContentType "application/json" -Body '{"email":"test@hopefinder.ie","password":"Password1!"}'
    $token = $login.accessToken
    Write-Host "   -> Auth Success! JWT Token Retrieved." -ForegroundColor Green
    Write-Host ""

    Write-Host "[2/5] Setting up User Profile..." -ForegroundColor Yellow
    $profileSetup = Invoke-RestMethod -Uri "$HOST_URL/api/profile" -Method PUT -ContentType "application/json" -Headers @{Authorization="Bearer $token"} -Body '{"location":"Ireland","diagnosis":{"name":"Huntington Disease","orphacode":"234","synonyms":["Huntington","HD"]},"weights":{"distance":0.35,"phase":0.30,"symptomMatch":0.25,"status":0.10}}'
    Write-Host "   -> Profile Success! Profile created for user." -ForegroundColor Green
    Write-Host ""

    Write-Host "[3/5] Testing Trial Service (Rank TOPSIS)..." -ForegroundColor Yellow
    $rank = Invoke-RestMethod -Uri "$HOST_URL/api/trials/rank?condition=huntington+disease" -Headers @{Authorization="Bearer $token"}
    Write-Host "   -> Trial Service Success! Ranked $($rank.total) trials." -ForegroundColor Green
    Write-Host "   -> Top Trial: $($rank.trials[0].nctId) (Score: $($rank.trials[0].matchScore))" -ForegroundColor Green
    Write-Host ""

    Write-Host "[4/5] Testing Watchlist Service..." -ForegroundColor Yellow
    # Just fetching the watchlist to ensure it responds
    $watchlist = Invoke-RestMethod -Uri "$HOST_URL/api/watchlist" -Headers @{Authorization="Bearer $token"}
    Write-Host "   -> Watchlist Success! User has $($watchlist.length) saved trials." -ForegroundColor Green
    Write-Host ""

    Write-Host "=============================================" -ForegroundColor Cyan
    Write-Host " ALL TESTS PASSED SUCCESSFULLY! 🚀 " -ForegroundColor Green
    Write-Host "=============================================" -ForegroundColor Cyan

} catch {
    Write-Host "=============================================" -ForegroundColor Red
    Write-Host " TEST FAILED! ❌ " -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $body = $reader.ReadToEnd()
        Write-Host " Error Body: $body" -ForegroundColor Red
    }
    Write-Host "=============================================" -ForegroundColor Red
}
