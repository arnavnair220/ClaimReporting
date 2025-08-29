import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    // Comment out HTTPS for ngrok compatibility
    // https: {
    //   key: '../backend/certificates/key.pem',
    //   cert: '../backend/certificates/cert.pem'
    // },
    allowedHosts: [
      'claimreporting.loca.lt',
      '.loca.lt',
      'localhost',
      '.ngrok.io',
      '.ngrok.app'
    ]
  }
})
