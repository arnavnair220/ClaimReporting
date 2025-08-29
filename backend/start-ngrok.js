const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config();

// Get the auth token from environment variables
const authToken = process.env.NGROK_AUTH_TOKEN;

if (!authToken) {
  console.error('❌ NGROK_AUTH_TOKEN not found in .env file!');
  console.error('💡 Make sure you have a .env file with NGROK_AUTH_TOKEN set');
  console.error('Example .env file:');
  console.error('NGROK_AUTH_TOKEN=your-actual-token-here');
  process.exit(1);
}

// Read the ngrok config template
const configPath = path.join(__dirname, 'ngrok-config.yml');
const configTemplate = fs.readFileSync(configPath, 'utf8');

// Replace the placeholder with the actual token
const configWithToken = configTemplate.replace('{{NGROK_AUTH_TOKEN}}', authToken);

// Write the temporary config file
const tempConfigPath = path.join(__dirname, 'ngrok-config-temp.yml');
fs.writeFileSync(tempConfigPath, configWithToken);

console.log('🚀 Starting ngrok with auth token...');
console.log(`📝 Using token: ${authToken.substring(0, 10)}...`);

// Start ngrok with the temporary config (quote the path for Windows)
const ngrok = spawn('ngrok', ['start', '--config', `"${tempConfigPath}"`, 'claimreporting', 'claimreporting-api'], {
  stdio: 'inherit',
  shell: true
});

// Handle process exit
ngrok.on('close', (code) => {
  console.log(`\n🛑 ngrok process exited with code ${code}`);
  
  // Clean up temporary config file
  try {
    fs.unlinkSync(tempConfigPath);
    console.log('🧹 Temporary config file cleaned up');
  } catch (err) {
    console.log('⚠️ Could not clean up temporary config file');
  }
});

// Handle errors
ngrok.on('error', (err) => {
  console.error('❌ Error starting ngrok:', err.message);
  process.exit(1);
});

// Handle process interruption
process.on('SIGINT', () => {
  console.log('\n🛑 Stopping ngrok...');
  ngrok.kill('SIGINT');
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Stopping ngrok...');
  ngrok.kill('SIGTERM');
}); 