$ErrorActionPreference = 'Stop'
$outputFile = "verify_output.txt"
"Starting Verification..." | Set-Content $outputFile

try {
    "1. Logging in as SuperAdmin..." | Add-Content $outputFile
    $sa = Invoke-RestMethod -Uri "http://localhost:5000/api/Auth/login" -Method Post -Body '{"Username":"SuperAdmin","Password":"SuperPassword123!"}' -ContentType "application/json"
    $token = $sa.token
    "   Success. Token obtained." | Add-Content $outputFile

    "2. Creating Test School 'AutoVerifySchool'..." | Add-Content $outputFile
    $schoolBody = @{
        RegionName = "NA"
        SchoolName = "AutoVerifySchool"
        SchoolCode = "AVS999"
        Address = "123 Test St"
        PrimaryContactEmail = "auto@verify.com"
        AdminUsername = "auto_admin"
        AdminPassword = "Password123!"
    } | ConvertTo-Json
    $school = Invoke-RestMethod -Uri "http://localhost:5000/api/SuperAdmin/schools" -Method Post -Body $schoolBody -ContentType "application/json" -Headers @{Authorization="Bearer $token"}
    $id = $school.schoolId
    "   Success. School ID: $id" | Add-Content $outputFile

    "3. Testing Active Login (Should Succeed)..." | Add-Content $outputFile
    try {
        $login = Invoke-RestMethod -Uri "http://localhost:5000/api/Auth/login" -Method Post -Body '{"Username":"auto_admin","Password":"Password123!"}' -ContentType "application/json"
        "   PASS: Login Successful." | Add-Content $outputFile
    } catch {
        "   FAIL: Login Failed unexpectedly." | Add-Content $outputFile
        $_.Exception.Message | Add-Content $outputFile
    }

    "4. Deactivating School..." | Add-Content $outputFile
    Invoke-RestMethod -Uri "http://localhost:5000/api/SuperAdmin/schools/$id/status" -Method Patch -Body '{"IsActive":false}' -ContentType "application/json" -Headers @{Authorization="Bearer $token"} | Out-Null
    "   Success." | Add-Content $outputFile

    "5. Testing Suspended Login (Should Fail)..." | Add-Content $outputFile
    try {
        $login = Invoke-RestMethod -Uri "http://localhost:5000/api/Auth/login" -Method Post -Body '{"Username":"auto_admin","Password":"Password123!"}' -ContentType "application/json"
        "   FAIL: Login Succeeded but should have failed!" | Add-Content $outputFile
    } catch {
        if ($_.Exception.Response.StatusCode -eq [System.Net.HttpStatusCode]::Forbidden) {
             "   PASS: Login Blocked (403 Forbidden) as expected." | Add-Content $outputFile
        } else {
             "   WARN: Login Blocked but unexpected status: $($_.Exception.Response.StatusCode)" | Add-Content $outputFile
             "   Message: $($_.Exception.Message)" | Add-Content $outputFile
        }
    }

    "6. Reactivating School..." | Add-Content $outputFile
    Invoke-RestMethod -Uri "http://localhost:5000/api/SuperAdmin/schools/$id/status" -Method Patch -Body '{"IsActive":true}' -ContentType "application/json" -Headers @{Authorization="Bearer $token"} | Out-Null
    "   Success." | Add-Content $outputFile

    "7. Testing Reactivated Login (Should Succeed)..." | Add-Content $outputFile
    try {
        $login = Invoke-RestMethod -Uri "http://localhost:5000/api/Auth/login" -Method Post -Body '{"Username":"auto_admin","Password":"Password123!"}' -ContentType "application/json"
        "   PASS: Login Successful." | Add-Content $outputFile
    } catch {
        "   FAIL: Login Failed." | Add-Content $outputFile
    }

} catch {
    "CRITICAL ERROR: $($_.Exception.Message)" | Add-Content $outputFile
}
