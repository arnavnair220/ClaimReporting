# Mobile Testing Guide for ClaimReporting

## Overview
This guide helps you test incident report submission from mobile devices using ngrok tunnels. **The system now automatically configures everything - no manual setup required!**

## Prerequisites
1. Backend server running on port 3001
2. Frontend server running on port 5173
3. Ngrok installed and configured
4. Mobile device with internet access

## Setup Steps

### 1. Start All Services (Automatic Configuration)
```bash
# Run the start script - it handles everything automatically!
start-all.bat
```

**What happens automatically:**
- ✅ Stops any existing services
- ✅ Starts backend and frontend servers
- ✅ Starts ngrok tunnels
- ✅ **Automatically detects ngrok URLs**
- ✅ **Automatically creates configuration file**
- ✅ **Frontend automatically connects to correct backend**

### 2. Wait for Auto-Configuration
The script will show:
```
AUTOMATIC CONFIGURATION:
- Waiting for ngrok to generate URLs...
- Will automatically detect and configure frontend-backend connection
- No manual configuration needed!
```

**Just wait for:**
```
✅ Auto-configuration complete!
📁 Configuration saved to: frontend\public\ngrok-config.json
🌐 Frontend URL: [your-frontend-url]
🔧 Backend URL: [your-backend-url]
```

### 3. Mobile Testing Ready!
Once you see "Mobile Testing Ready!", you can:
- Open the frontend ngrok URL on your phone
- The app automatically connects to the correct backend
- **No manual configuration needed!**

## Testing on Mobile

### 1. Access the App
- Open your mobile browser
- Navigate to the frontend ngrok URL (shown in the console)
- The app should load normally

### 2. Test Incident Report Submission
1. Fill out the incident report form
2. Try voice recording (if supported)
3. Submit the form
4. Check for any error messages

### 3. Debug Information
The mobile app includes a debug section that shows:
- Device information
- Location status
- Speech recognition status
- API connection details

## Common Issues & Solutions

### Issue: "Load Failed" Error
**Symptoms:** Network error when submitting incident reports
**Causes:**
- Backend ngrok tunnel not accessible
- Automatic configuration failed
- Network connectivity problems

**Solutions:**
1. **Check if auto-configuration worked:**
   - Look for "✅ Auto-configuration complete!" message
   - Verify `frontend/public/ngrok-config.json` exists
2. **If auto-configuration failed:**
   - Run `check-ngrok-status.bat` to see current status
   - Restart with `start-all.bat`
3. **Manual fallback (if needed):**
   - Check ngrok dashboard: http://localhost:4040
   - Manually update `frontend/public/ngrok-config.json`

### Issue: Auto-Configuration Failed
**Symptoms:** Script shows "❌ Could not auto-configure"
**Solutions:**
1. Wait longer for ngrok to fully start
2. Check ngrok is running: `curl http://localhost:4040/api/tunnels`
3. Restart the script: `start-all.bat`

### Issue: CORS Errors
**Symptoms:** Browser console shows CORS policy errors
**Solutions:**
1. Verify backend CORS configuration
2. Check that both frontend and backend use HTTPS
3. Ensure ngrok tunnels are properly configured

## Troubleshooting Steps

### 1. Check Current Status
```bash
# See current ngrok status and configuration
check-ngrok-status.bat
```

### 2. Check Network Connectivity
```bash
# Test backend connectivity
curl -v https://[backend-url]/api/health

# Test frontend connectivity
curl -v https://[frontend-url]
```

### 3. Verify Ngrok Status
- Check ngrok dashboard: http://localhost:4040
- Ensure both tunnels are active
- Check for any error messages

### 4. Browser Console Debugging
On mobile device:
1. Open browser developer tools (if available)
2. Check Console tab for errors
3. Check Network tab for failed requests
4. Look for CORS or network errors

## Mobile-Specific Considerations

### 1. Browser Compatibility
- **Chrome Mobile:** Full support
- **Safari iOS:** Limited Web Speech API support
- **Firefox Mobile:** Good support
- **Edge Mobile:** Good support

### 2. Network Conditions
- Test on different network types (WiFi, 4G, 5G)
- Test with slow network conditions
- Test with intermittent connectivity

### 3. Device Permissions
- Microphone access for voice recording
- Location access for incident location
- Camera access for photo uploads

## Success Indicators

When everything is working correctly, you should see:
1. ✅ App loads without errors
2. ✅ Forms submit successfully
3. ✅ Voice recording works (if supported)
4. ✅ Location detection works
5. ✅ Incident reports are saved to database
6. ✅ Success notifications appear

## Getting Help

If you continue to experience issues:
1. **Check the browser console** for detailed error messages
2. **Run `check-ngrok-status.bat`** to see current configuration
3. **Verify all services are running** correctly
4. **Test the same functionality on desktop** first
5. **Review the debug information** in the mobile app

## Quick Test Checklist

- [ ] Run `start-all.bat` and wait for completion
- [ ] See "✅ Auto-configuration complete!" message
- [ ] `ngrok-config.json` file exists and has correct URLs
- [ ] Mobile device can access frontend URL
- [ ] Backend API health check passes
- [ ] Incident form loads without errors
- [ ] Form submission works
- [ ] Voice recording works (if supported)
- [ ] Location detection works
- [ ] No console errors
- [ ] No network errors

## **🎉 Key Benefits of New System**

- **Zero Manual Configuration** - Everything happens automatically
- **Self-Healing** - Automatically detects and configures correct URLs
- **Reliable** - Built-in error handling and fallbacks
- **Simple** - Just run one script and wait
- **Debug-Friendly** - Clear status messages and error reporting
