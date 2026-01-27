$ErrorActionPreference = 'Stop'
"Starting Deactivation Verification..."

# 1. Login SuperAdmin
$sa = Invoke-RestMethod -Uri "http://localhost:5000/api/Auth/login" -Method Post -Body '{"Username":"SuperAdmin","Password":"SuperPassword123!"}' -ContentType "application/json"
$token = $sa.token

# 2. Get Schools
$schools = Invoke-RestMethod -Uri "http://localhost:5000/api/SuperAdmin/schools" -Method Get -Headers @{Authorization = "Bearer $token" }
$targetSchool = $schools | Select-Object -First 1

if (!$targetSchool) {
    Write-Error "No schools found to test!"
}

$schoolId = $targetSchool.schoolId
Write-Host "Testing School: $($targetSchool.schoolName) ($schoolId)"

# 3. Deactivate
Write-Host "Deactivating School..."
Invoke-RestMethod -Uri "http://localhost:5000/api/SuperAdmin/schools/$schoolId/status" -Method Patch -Body '{"IsActive":false}' -ContentType "application/json" -Headers @{Authorization = "Bearer $token" }

# 4. Try Login (Expect 403)
Write-Host "Attempting Login (Should Fail)..."
try {
    # Using 'auto_admin' or checking if I can use the admin credential of the target school.
    # The 'NewSuperAdmin' script usually creates schools. 
    # Let's try the credential we used before 'auto_admin'. Assuming it belongs to a school I can check.
    # Actually, let's just use the credentials if known. If not, I'll rely on the previous known one 'auto_admin' which belongs to 'AutoVerifySchool' (if it exists).
    
    $login = Invoke-RestMethod -Uri "http://localhost:5000/api/Auth/login" -Method Post -Body '{"Username":"auto_admin","Password":"Password123!"}' -ContentType "application/json"
    Write-Host "FAIL: Login Succeeded but should have failed!" -ForegroundColor Red
}
catch {
    if ($_.Exception.Response.StatusCode -eq [System.Net.HttpStatusCode]::Forbidden) {
        Write-Host "PASS: Login Blocked (403 Forbidden). Account Deactivated." -ForegroundColor Green
    }
    else {
        Write-Host "FAIL: Unexpected Error: $($_.Exception.Message)" -ForegroundColor Yellow
    }
}

# 5. Reactivate
Write-Host "Reactivating School..."
Invoke-RestMethod -Uri "http://localhost:5000/api/SuperAdmin/schools/$schoolId/status" -Method Patch -Body '{"IsActive":true}' -ContentType "application/json" -Headers @{Authorization = "Bearer $token" }

# 6. Try Login (Expect 200)
Write-Host "Attempting Login (Should Succeed)..."
try {
    $login = Invoke-RestMethod -Uri "http://localhost:5000/api/Auth/login" -Method Post -Body '{"Username":"auto_admin","Password":"Password123!"}' -ContentType "application/json"
    Write-Host "PASS: Login Successful." -ForegroundColor Green
}
catch {
    Write-Host "FAIL: Login Failed." -ForegroundColor Red
}
