try {
    $response = Invoke-RestMethod -Uri "http://localhost:5000/api/StudentAdmission/save" -Method Post -ContentType "application/json" -InFile "temp_payload.json" -ErrorAction Stop
    Write-Host "Success:"
    $response | ConvertTo-Json
}
catch {
    Write-Host "Error Caught:"
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $body = $reader.ReadToEnd()
        Write-Host $body
    }
    else {
        Write-Host $_.Exception.Message
    }
}
