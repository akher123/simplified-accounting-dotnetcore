param(
    [string]$BaseUrl = "http://localhost:5202",
    [string]$UserName = "preparer1",
    [string]$Password = "Admin@123"
)

$ErrorActionPreference = "Continue"

function Invoke-ApiRequest {
    param(
        [string]$Uri,
        [string]$Method = "Get",
        [hashtable]$Headers = @{},
        [string]$Body = $null
    )

    try {
        $params = @{
            Uri             = $Uri
            Method          = $Method
            Headers         = $Headers
            UseBasicParsing = $true
        }
        if ($Body) {
            $params["Body"] = $Body
            $params["ContentType"] = "application/json"
        }

        $response = Invoke-WebRequest @params
        return @{ StatusCode = [int]$response.StatusCode; Content = $response.Content }
    }
    catch {
        if ($_.Exception.Response -and $_.Exception.Response.StatusCode) {
            return @{ StatusCode = [int]$_.Exception.Response.StatusCode; Content = "" }
        }
        throw
    }
}

$passed = 0
$failed = 0

$unauth = Invoke-ApiRequest -Uri "$BaseUrl/api/accounting/companies/list?pageNumber=1&pageSize=10"
if ($unauth.StatusCode -eq 401) {
    $passed++
    Write-Host "OK   Unauthenticated companies — HTTP 401" -ForegroundColor Green
}
else {
    $failed++
    Write-Host "FAIL Unauthenticated companies — HTTP $($unauth.StatusCode)" -ForegroundColor Red
}

$loginBody = (@{ userName = $UserName; password = $Password } | ConvertTo-Json -Compress)
$loginResponse = Invoke-ApiRequest -Uri "$BaseUrl/api/accounting/auth/login" -Method Post -Body $loginBody
if ($loginResponse.StatusCode -ne 200) {
    $failed++
    Write-Host "FAIL Login — HTTP $($loginResponse.StatusCode)" -ForegroundColor Red
    Write-Host "Smoke complete: $passed passed, $failed failed"
    exit 1
}

$login = $loginResponse.Content | ConvertFrom-Json
if ([string]::IsNullOrWhiteSpace($login.result.accessToken)) {
    $failed++
    Write-Host "FAIL Login — no accessToken" -ForegroundColor Red
    exit 1
}

$passed++
Write-Host "OK   Login — token received" -ForegroundColor Green

$headers = @{ Authorization = "Bearer $($login.result.accessToken)" }

$endpoints = @(
    "/api/accounting/supplier-bills/next-bill-no",
    "/api/accounting/supplier-bills/search?pageNumber=1&pageSize=10",
    "/api/accounting/vouchers/next-post-no",
    "/api/accounting/material-receives/next-mrr-no",
    "/api/accounting/suppliers/list",
    "/api/accounting/chart-of-accounts/tree",
    "/api/accounting/voucher-types/list",
    "/api/accounting/currencies/list",
    "/api/accounting/users/roles"
)

foreach ($path in $endpoints) {
    $r = Invoke-ApiRequest -Uri "$BaseUrl$path" -Headers $headers
    if ($r.StatusCode -ge 200 -and $r.StatusCode -lt 300) {
        $passed++
        Write-Host "OK   GET $path — HTTP $($r.StatusCode)" -ForegroundColor Green
    }
    else {
        $failed++
        Write-Host "FAIL GET $path — HTTP $($r.StatusCode)" -ForegroundColor Red
    }
}

function Invoke-ApiBinaryGet {
    param(
        [string]$Uri,
        [hashtable]$Headers = @{}
    )
    try {
        $response = Invoke-WebRequest -Uri $Uri -Method Get -Headers $Headers -UseBasicParsing
        return @{
            StatusCode  = [int]$response.StatusCode
            ContentType = $response.Headers["Content-Type"]
            Length      = $response.RawContentLength
        }
    }
    catch {
        if ($_.Exception.Response) {
            return @{ StatusCode = [int]$_.Exception.Response.StatusCode; ContentType = $null; Length = 0 }
        }
        throw
    }
}

$reportUrl = "$BaseUrl/api/accounting/reports/trial-balance?fromDate=2000-01-01&toDate=2099-12-31&format=pdf"
$report = Invoke-ApiBinaryGet -Uri $reportUrl -Headers $headers
if ($report.StatusCode -eq 200 -and $report.ContentType -like "*application/pdf*" -and $report.Length -gt 100) {
    $passed++
    Write-Host "OK   GET trial-balance PDF — HTTP 200, $($report.Length) bytes" -ForegroundColor Green
}
elseif ($report.StatusCode -eq 404) {
    $passed++
    Write-Host "OK   GET trial-balance PDF — HTTP 404 (no rows; endpoint reachable)" -ForegroundColor Green
}
else {
    $failed++
    Write-Host "FAIL GET trial-balance PDF — HTTP $($report.StatusCode)" -ForegroundColor Red
}

$badFormat = Invoke-ApiRequest -Uri "$BaseUrl/api/accounting/reports/trial-balance?fromDate=2025-01-01&toDate=2025-12-31&format=doc" -Headers $headers
if ($badFormat.StatusCode -eq 400) {
    $passed++
    Write-Host "OK   GET trial-balance invalid format — HTTP 400" -ForegroundColor Green
}
else {
    $failed++
    Write-Host "FAIL GET trial-balance invalid format — HTTP $($badFormat.StatusCode)" -ForegroundColor Red
}

Write-Host ""
Write-Host "Smoke complete: $passed passed, $failed failed"
if ($failed -gt 0) { exit 1 }