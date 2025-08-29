import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import path from 'path';
import https from 'https';
import fs from 'fs';

import authRoutes from './routes/auth';
import incidentRoutes from './routes/incidents';
import transcriptRoutes from './routes/transcript';

dotenv.config();

const app = express();
const prisma = new PrismaClient();
const PORT = Number(process.env.PORT) || 3001;
const HTTPS_PORT = Number(process.env.HTTPS_PORT) || 3443;

// CORS must come before helmet to ensure proper header handling
app.use(cors({
  origin: true, // Allow all origins for testing
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/incidents', incidentRoutes);
app.use('/api', transcriptRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/', (req, res) => {
  res.json({ 
    message: 'ClaimReporting API',
    version: '1.0.0',
    endpoints: [
      '/api/auth',
      '/api/incidents'
    ]
  });
});

// HTTPS server configuration (only if certificates exist and are valid)
let httpsServer: https.Server | null = null;

try {
  const certPath = path.join(__dirname, '../certificates/cert.pem');
  const keyPath = path.join(__dirname, '../certificates/key.pem');
  
  if (fs.existsSync(certPath) && fs.existsSync(keyPath)) {
    const httpsOptions = {
      key: fs.readFileSync(keyPath),
      cert: fs.readFileSync(certPath)
    };
    
    // Create HTTPS server
    httpsServer = https.createServer(httpsOptions, app);
    
    // Start HTTPS server
    httpsServer.listen(HTTPS_PORT, '0.0.0.0', () => {
      console.log(`🔒 HTTPS Server running on port ${HTTPS_PORT}`);
      console.log(`🌐 HTTPS Server accessible on all network interfaces`);
      console.log(`🔗 Local access: https://localhost:${HTTPS_PORT}`);
    });
  } else {
    console.log('⚠️  HTTPS certificates not found. Running HTTP only.');
  }
} catch (error) {
  console.log('⚠️  HTTPS certificate error. Running HTTP only.');
  console.log(`📝 Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
}

const gracefulShutdown = async () => {
  console.log('🛑 Graceful shutdown initiated...');
  
  if (httpsServer) {
    httpsServer.close(() => {
      console.log('🔒 HTTPS server closed');
    });
  }
  
  await prisma.$disconnect();
  process.exit(0);
};

process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);

// Keep HTTP server for local development
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 HTTP Server running on port ${PORT}`);
  console.log(`🌐 Server accessible on all network interfaces`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
});

export { prisma };