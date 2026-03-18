# Script to register 5 students and add them to Math1 class
$baseUrl = "http://localhost:5000/api"

Write-Host "=== Adding 5 Students to Math1 Class ===" -ForegroundColor Green
Write-Host ""

# Student data
$students = @(
    @{ Email = "s2@gmail.com"; Password = "student2"; FullName = "Student Two"; RollNumber = "ROLL002" },
    @{ Email = "s3@gmail.com"; Password = "student3"; FullName = "Student Three"; RollNumber = "ROLL003" },
    @{ Email = "s4@gmail.com"; Password = "student4"; FullName = "Student Four"; RollNumber = "ROLL004" },
    @{ Email = "s5@gmail.com"; Password = "student5"; FullName = "Student Five"; RollNumber = "ROLL005" },
    @{ Email = "s6@gmail.com"; Password = "student6"; FullName = "Student Six"; RollNumber = "ROLL006" }
)

# Step 1: Register each student
Write-Host "Step 1: Registering students..." -ForegroundColor Yellow
foreach ($student in $students) {
    $registerBody = @{
        email = $student.Email
        password = $student.Password
        fullName = $student.FullName
        role = "Student"
        department = "Computer Science"
    } | ConvertTo-Json

    try {
        $response = Invoke-RestMethod -Uri "$baseUrl/auth/register" -Method Post -Body $registerBody -ContentType "application/json"
        Write-Host "Registered: $($student.Email)" -ForegroundColor Green
    } catch {
        Write-Host "Failed to register $($student.Email)" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "Registration Complete!" -ForegroundColor Green
