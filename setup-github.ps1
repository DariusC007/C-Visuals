# GitHub Repository Setup Script
# This script will help you create a private repository named "C++ Visuals"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "GitHub Repository Setup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if GitHub CLI is installed
$ghInstalled = Get-Command gh -ErrorAction SilentlyContinue

if ($ghInstalled) {
    Write-Host "GitHub CLI detected! Using automated setup..." -ForegroundColor Green
    Write-Host ""
    
    # Create the repository using gh CLI
    Write-Host "Creating private repository 'C++ Visuals'..." -ForegroundColor Yellow
    gh repo create "C++ Visuals" --private --source=. --remote=origin --push
    
    Write-Host ""
    Write-Host "Repository created and code pushed successfully!" -ForegroundColor Green
} else {
    Write-Host "GitHub CLI not found. Using manual setup..." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Please follow these steps:" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "1. Go to https://github.com/new" -ForegroundColor White
    Write-Host "2. Set repository name to: C++ Visuals" -ForegroundColor White
    Write-Host "3. Set visibility to: Private" -ForegroundColor White
    Write-Host "4. Do NOT initialize with README, .gitignore, or license" -ForegroundColor White
    Write-Host "5. Click 'Create repository'" -ForegroundColor White
    Write-Host ""
    Write-Host "After creating the repository, GitHub will show you commands." -ForegroundColor Yellow
    Write-Host "Use these commands instead (replace YOUR_USERNAME):" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "git remote add origin https://github.com/YOUR_USERNAME/Cpp-Visuals.git" -ForegroundColor Green
    Write-Host "git branch -M main" -ForegroundColor Green
    Write-Host "git push -u origin main" -ForegroundColor Green
    Write-Host ""
    Write-Host "Or if you prefer SSH:" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "git remote add origin git@github.com:YOUR_USERNAME/Cpp-Visuals.git" -ForegroundColor Green
    Write-Host "git branch -M main" -ForegroundColor Green
    Write-Host "git push -u origin main" -ForegroundColor Green
    Write-Host ""
    Write-Host "Press Enter to continue..." -ForegroundColor Cyan
    Read-Host
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Setup Complete!" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
