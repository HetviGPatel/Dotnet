$baseUrl = "http://localhost:5000/api"

Write-Host "=== Registering 5 Students ===" -ForegroundColor Green

$students = @(
    @{ Email = "s2@gmail.com"; Password = "student2"; FullName = "Student Two" },
    @{ Email = "s3@gmail.com"; Password = "student3"; FullName = "Student Three" },
    @{ Email = "s4@gmail.com"; Password = "student4"; FullName = "Student Four" },
    @{ Email = "s5@gmail.com"; Password = "student5"; FullName = "Student Five" },
    @{ Email = "s6@gmail.com"; Password = "student6"; FullName = "Student Six" }
)

foreach ($student in $students) {
    $body = @{
        email = $student.Email
        password = $student.Password
        fullName = $student.FullName
        role = "Student"
        department = "Computer Science"
    } | ConvertTo-Json

    try {
        $response = Invoke-RestMethod -Uri "$baseUrl/auth/register" -Method Post -Body $body -ContentType "application/json" -ErrorAction Stop
        Write-Host "SUCCESS: $($student.Email)" -ForegroundColor Green
    } catch {
        if ($_.Exception.Response.StatusCode -eq 400) {
            Write-Host "ALREADY EXISTS: $($student.Email)" -ForegroundColor Yellow
        } else {
            Write-Host "ERROR: $($student.Email) - $($_.Exception.Message)" -ForegroundColor Red
        }
    }
}

Write-Host ""
Write-Host "=== Registration Complete ===" -ForegroundColor Green
Write-Host "Now you can upload Math1_Students.csv to add them to the class"
