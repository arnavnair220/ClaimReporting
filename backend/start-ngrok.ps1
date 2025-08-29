# PowerShell script to start ngrok v2 with Sophos troubleshooting
# Run this as Administrator if you encounter permission issues

Write-Host "🚀 Starting ngrok v2 with Sophos troubleshooting..." -ForegroundColor Green
Write-Host "📅 Started at: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')" -ForegroundColor Cyan
Write-Host "🔍 Logging level: DEBUG" -ForegroundColor Yellow

# Create logs directory
$logsDir = Join-Path $PSScriptRoot "logs"
if (-not (Test-Path $logsDir)) {
    New-Item -ItemType Directory -Path $logsDir | Out-Null
    Write-Host "📁 Created logs directory: $logsDir" -ForegroundColor Green
}

# Create timestamped log file
$timestamp = Get-Date -Format "yyyy-MM-dd-HH-mm-ss"
$logFile = Join-Path $logsDir "ngrok-$timestamp.log"
Write-Host "📁 Log file: $logFile" -ForegroundColor Cyan

# Function to write logs
function Write-Log {
    param([string]$Message, [string]$Level = "INFO")
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $logEntry = "[$timestamp] [$Level] $Message"
    
    switch ($Level) {
        "ERROR" { Write-Host $logEntry -ForegroundColor Red }
        "WARN"  { Write-Host $logEntry -ForegroundColor Yellow }
        "SUCCESS" { Write-Host $logEntry -ForegroundColor Green }
        default { Write-Host $logEntry -ForegroundColor White }
    }
    
    # Append to log file
    Add-Content -Path $logFile -Value $logEntry
}

# Check if ngrok is installed
try {
    $ngrokVersion = npx ngrok version 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Log "✅ ngrok v2 found: $ngrokVersion" "SUCCESS"
    } else {
        Write-Log "❌ ngrok not found, installing..." "ERROR"
        npm install -g ngrok
    }
} catch {
    Write-Log "❌ Error checking ngrok: $_" "ERROR"
}

# Check for Sophos processes
Write-Log "🔍 Checking for Sophos processes..." "INFO"
$sophosProcesses = Get-Process | Where-Object { $_.ProcessName -like "*sophos*" -or $_.ProcessName -like "*sav*" }
if ($sophosProcesses) {
    Write-Log "⚠️  Sophos processes detected:" "WARN"
    $sophosProcesses | ForEach-Object { Write-Log "   - $($_.ProcessName) (PID: $($_.Id))" "WARN" }
    Write-Log "💡 Sophos may interfere with ngrok. Consider:" "WARN"
    Write-Log "   1. Temporarily disabling Sophos web filtering" "WARN"
    Write-Log "   2. Adding ngrok.io to Sophos whitelist" "WARN"
    Write-Log "   3. Running ngrok from Sophos exclusion list" "WARN"
} else {
    Write-Log "✅ No Sophos processes detected" "SUCCESS"
}

# Check firewall status
Write-Log "🔍 Checking Windows Firewall..." "INFO"
$firewallStatus = Get-NetFirewallProfile | Select-Object Name, Enabled
foreach ($profile in $firewallStatus) {
    Write-Log "   - $($profile.Name): $($profile.Enabled)" "INFO"
}

# Start ngrok v2 with comprehensive logging
Write-Log "🚀 Launching ngrok v2..." "INFO"
Write-Log "📊 Process will be logged to: $logFile" "INFO"

try {
    # Start ngrok in background with logging
    $ngrokJob = Start-Job -ScriptBlock {
        param($port, $logFile)
        
        # Change to the script directory
        Set-Location $using:PSScriptRoot
        
        # Start ngrok v2 with detailed logging
        $process = Start-Process -FilePath "npx" -ArgumentList "ngrok", "http", $port, "--log=stdout", "--log-level=debug" -PassThru -RedirectStandardOutput $logFile -RedirectStandardError "$logFile.error"
        
        # Wait for process to start
        Start-Sleep -Seconds 2
        
        # Check if process is running
        if ($process.HasExited) {
            "ngrok failed to start"
        } else {
            "ngrok v2 started successfully with PID: $($process.Id)"
        }
        
        # Keep job alive
        while (-not $process.HasExited) {
            Start-Sleep -Seconds 1
        }
    } -ArgumentList 3001, $logFile

    Write-Log "✅ ngrok v2 job started" "SUCCESS"
    Write-Log "📊 Job ID: $($ngrokJob.Id)" "INFO"
    
    # Monitor the job
    Write-Log "⏳ Monitoring ngrok v2... Press Ctrl+C to stop" "INFO"
    Write-Log "🔍 Visit http://localhost:4040 for ngrok web interface" "INFO"
    Write-Log "💡 For ngrok v2, check: http://localhost:4040/status" "INFO"
    
    # Wait for user to stop
    while ($true) {
        Start-Sleep -Seconds 5
        
        # Check job status
        $jobStatus = Get-Job -Id $ngrokJob.Id
        if ($jobStatus.State -eq "Failed") {
            Write-Log "❌ ngrok job failed" "ERROR"
            break
        }
        
        # Show recent log entries
        if (Test-Path $logFile) {
            $recentLogs = Get-Content $logFile -Tail 3
            foreach ($log in $recentLogs) {
                if ($log -notmatch "^\[.*\] \[INFO\]") {
                    Write-Host $log -ForegroundColor Gray
                }
            }
        }
    }
    
} catch {
    Write-Log "💥 Error starting ngrok: $_" "ERROR"
    Write-Log "💡 Try running as Administrator or check Sophos settings" "WARN"
} finally {
    # Cleanup
    if ($ngrokJob) {
        Stop-Job -Id $ngrokJob.Id
        Remove-Job -Id $ngrokJob.Id
        Write-Log "🧹 Cleaned up ngrok job" "INFO"
    }
    
    Write-Log "🔚 Script finished" "INFO"
    Write-Log "📁 Check logs at: $logFile" "INFO"
} 