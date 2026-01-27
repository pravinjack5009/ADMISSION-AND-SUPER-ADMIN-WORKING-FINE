$ErrorActionPreference = 'Stop'
try {
    # 1. Login as SuperAdmin to create a temp school admin
    $sa = Invoke-RestMethod -Uri "http://localhost:5000/api/Auth/login" -Method Post -Body '{"Username":"SuperAdmin","Password":"SuperPassword123!"}' -ContentType "application/json"
    $token = $sa.token
    
    # 2. Create School Admin
    $rand = Get-Random
    $adminUser = "debug_admin_$rand"
    $schoolBody = @{
        SchoolName          = "DebugSchool"
        SchoolCode          = "DBG$rand"
        Address             = "Debug St"
        PrimaryContactEmail = "debug_$rand@test.com"
        AdminUsername       = $adminUser
        AdminPassword       = "Password123!"
    } | ConvertTo-Json
    
    Write-Host "Creating School with Admin: $adminUser"
    $school = Invoke-RestMethod -Uri "http://localhost:5000/api/SuperAdmin/schools" -Method Post -Body $schoolBody -ContentType "application/json" -Headers @{Authorization = "Bearer $token" }
    
    # 3. Login as School Admin
    Write-Host "Logging in as School Admin..."
    $login = Invoke-RestMethod -Uri "http://localhost:5000/api/Auth/login" -Method Post -Body (@{Username = $adminUser; Password = "Password123!" } | ConvertTo-Json) -ContentType "application/json"
    $adminToken = $login.token
    
    # 4. Call Stats Endpoint
    Write-Host "Calling /api/SchoolAdmin/stats..."
    try {
        $stats = Invoke-RestMethod -Uri "http://localhost:5000/api/SchoolAdmin/stats" -Method Get -Headers @{Authorization = "Bearer $adminToken" }
        Write-Host "SUCCESS: Code 200"
        $stats | ConvertTo-Json
    }
    catch {
        Write-Host "ERROR: $($_.Exception.Message)"
        if ($_.Exception.Response) {
            $reader = New-Object System.IO.StreamReader $_.Exception.Response.GetResponseStream()
            $errBody = $reader.ReadToEnd()
            Write-Host "RESPONSE BODY: $errBody"
        }
    }

}
catch {
    Write-Host "SETUP ERROR: $($_.Exception.Message)"
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader $_.Exception.Response.GetResponseStream()
        $errBody = $reader.ReadToEnd()
        Write-Host "SETUP RESPONSE: $errBody"
    }
}
