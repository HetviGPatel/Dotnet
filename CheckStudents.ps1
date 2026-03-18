# Check if students are registered
$baseUrl = "http://localhost:5000/api"

Write-Host "Checking registered students..." -ForegroundColor Yellow

$students = @("s2@gmail.com", "s3@gmail.com", "s4@gmail.com", "s5@gmail.com", "s6@gmail.com")

foreach ($email in $students) {
    try {
        # Try to login to verify account exists
        $loginBody = @{
            email = $email
            password = $email.Replace("@gmail.com", "").Replace("s", "student")
        } | ConvertTo-Json

        $response = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -Body $loginBody -ContentType "application/json" -ErrorAction Stop
        Write-Host "✓ $email is registered and can login" -ForegroundColor Green
    } catch {
        Write-Host "✗ $email - NOT registered or wrong password" -ForegroundColor Red
        Write-Host "  Error: $($_.Exception.Message)" -ForegroundColor Gray
    }
}
