# ClaimReporting - Workers' Comp Incident Reporting System

A modern mobile-first web application for workplace incident reporting with AI-powered features, voice transcription, and gamification to reduce reporting friction and improve safety compliance.

## 🎯 Purpose

**Goal**: Increase timely incident reporting from 73% to 85% within 3 days  
**Solution**: Mobile-optimized reporting with AI assistance and reward system

## ✨ Core Functionality & Features

### 🎤 **AI-Powered Voice Reporting System** ✅
- **Voice-to-Text Conversion**: Real-time speech recognition using Web Speech API
- **Intelligent Data Extraction**: Perplexity AI-powered analysis converts natural language to structured incident data
- **Automatic Classification**: AI determines injury type, body part, severity level, and location
- **2-Minute Reporting Process**: Streamlined workflow from voice input to incident submission
- **Name Extraction**: Automatically identifies affected parties and reporters from voice transcripts

### 📱 **Mobile-First Progressive Web App** ✅
- **Responsive Design**: Optimized for all mobile devices and screen sizes
- **Offline Capability**: Critical functions work without internet connection
- **Install-to-Homescreen**: Native app-like experience with push notifications
- **Camera Integration**: Photo evidence capture for incident documentation

### 🏆 **Gamification & Engagement System** 🚧
- **Credit Rewards**: Earn points for timely incident reporting (database schema ready)
- **Leaderboards**: Competitive ranking system to encourage participation (planned)
- **Achievement Badges**: Recognition for safety milestones and reporting consistency (planned)
- **Progress Tracking**: Visual feedback on reporting goals and compliance (planned)

### 🧠 **AI Triage & Risk Assessment** ✅
- **Severity Classification**: Medical-grade assessment (LOW, MEDIUM, HIGH, CRITICAL)
- **Injury Pattern Recognition**: Identifies common workplace injury types
- **Risk Recommendations**: AI-generated safety suggestions and prevention tips
- **Trend Analysis**: Identifies recurring safety issues and high-risk areas (planned)

### 📊 **Multi-Role Dashboard System** 🚧
- **Employee Dashboard**: Personal incident history, credit balance, and reporting tools (planned)
- **Supervisor Dashboard**: Team incident overview, validation workflow, and approval system (planned)
- **Risk Services Dashboard**: Advanced reporting, compliance metrics, and insurance integration (planned)

### 🔐 **Security & Compliance Features** ✅
- **Anonymous Reporting**: Privacy-protected incident submissions with optional authentication
- **Role-Based Access Control**: Granular permissions for different user types
- **Audit Trails**: Complete logging of all system actions and data changes
- **HIPAA Compliance**: Secure handling of medical and injury information
- **Data Encryption**: Protection of sensitive incident and personal data

### 📈 **Analytics & Business Intelligence** 🚧
- **Real-Time Metrics**: Live dashboard with incident counts, timeliness percentages, and trends (planned)
- **Cost Impact Analysis**: Estimated savings from improved reporting and prevention (database ready)
- **Compliance Reporting**: Automated generation of safety compliance documents (planned)
- **Export Capabilities**: FNOL data, CSV reports, and broker/carrier integration ready (planned)

## 🎨 Design & Branding

- **Company Theme**: Color palette and design elements match CompScience brand identity
- **Professional UI/UX**: Clean, modern interface optimized for workplace safety applications
- **Accessibility**: WCAG compliant design for inclusive user experience

## 🛠️ Tech Stack

### **Frontend**
- **React 19.1.1** + **TypeScript 5.8.3** + **Vite 7.1.2** + **Tailwind CSS 4.1.12**
- **UI Components**: Headless UI 2.2.7, Heroicons 2.2.0, Lucide React 0.542.0
- **Routing**: React Router DOM 7.8.2
- **HTTP Client**: Axios 1.11.0

### **Backend**
- **Express 5.1.0** + **TypeScript 5.9.2** + **Prisma ORM 6.14.0**
- **Database**: SQLite (development and production)
- **AI**: Perplexity AI API for voice transcription processing
- **Authentication**: JWT with bcryptjs
- **Security**: Helmet 8.1.0, CORS, Morgan logging

### **Development Tools**
- **Mobile Testing**: ngrok for HTTPS tunneling
- **Database**: Prisma Studio for data management
- **Package Manager**: npm
- **HTTPS Support**: Built-in SSL certificate support for local development

## 🚀 Setup

### **Prerequisites**

- **Node.js 18+** and npm
- **Git** for cloning
- **ngrok account** for mobile testing (optional)

### **1. Clone and Install**

```bash
# Clone the repository
git clone <repository-url>
cd ClaimReporting

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### **2. Environment Configuration**

Create `backend/.env` file with your configuration:

```env
# Ngrok Configuration
NGROK_AUTH_TOKEN=your-ngrok-auth-token-here

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-min-32-characters

# Database Configuration
DATABASE_URL="file:./dev.db"

# Server Configuration
PORT=3001
HTTPS_PORT=3443
NODE_ENV=development

# API Keys
PERPLEXITY_API_KEY=your-perplexity-api-key-here
```

**Required:**
- `NGROK_AUTH_TOKEN`: Get from [ngrok dashboard](https://dashboard.ngrok.com)
- `JWT_SECRET`: Strong random string for authentication
- `PERPLEXITY_API_KEY`: For AI voice processing (optional)

### **3. Database Setup**

```bash
cd backend

# Generate Prisma client
npx prisma generate

# Create and seed database
npx prisma db push
npx prisma db seed
```

### **4. Start Development Servers**

**Option A: Use Batch Files (Windows)**
```bash
# Start everything at once
start-all.bat

# Or start mobile development environment
start-mobile-dev.bat
```

**Option B: Manual Start**
```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
cd frontend
npm run dev

# Terminal 3: ngrok (for mobile testing)
cd backend
ngrok start --config=ngrok-config.yml --all
```

### **5. Access Your App**

- **Local Development**: http://localhost:5173
- **Backend API**: http://localhost:3001
- **Mobile Testing**: Use ngrok URLs from terminal output
- **Database Management**: `npx prisma studio` (opens in browser)

---

## 🚀 Quick Start

### **Option 1: Windows Batch Files (Recommended)**

#### Start All Services at Once
```bash
# Double-click or run from command line
start-all.bat
```
This will automatically start:
- Backend server on port 3001 (HTTP) and 3443 (HTTPS if certificates exist)
- Frontend server on port 5173
- ngrok tunnels for mobile testing

#### Start Mobile Development Environment
```bash
# For step-by-step mobile setup
start-mobile-dev.bat
```

### **Option 2: Manual Setup**

#### 1. Installation
```bash
# Clone and install dependencies
git clone <repository-url>
cd ClaimReporting
cd backend && npm install
cd ../frontend && npm install
```

#### 2. Environment Setup
Create `backend/.env` (see Security Setup section above for complete configuration):
```bash
DATABASE_URL="file:./dev.db"  # SQLite for development
JWT_SECRET="your-super-secret-jwt-key-min-32-chars"
NGROK_AUTH_TOKEN="your-ngrok-auth-token"
PERPLEXITY_API_KEY="your-perplexity-api-key"
PORT=3001
```

#### 3. Database Setup
```bash
cd backend
npx prisma db push
npx prisma generate
```

#### 4. Development Servers

**Local Development:**
```bash
# Terminal 1: Backend
cd backend && npm run dev

# Terminal 2: Frontend  
cd frontend && npm run dev
```

**Mobile Testing (with ngrok):**
```bash
# Terminal 1: Backend
cd backend && npm run dev

# Terminal 2: Frontend
cd frontend && npm run dev

# Terminal 3: Start ngrok tunnels
cd backend && ngrok start --config=ngrok-config.yml --all
```

### 5. Access
- **Local**: http://localhost:5173
- **HTTPS Local**: https://localhost:3443 (if certificates exist)
- **Mobile**: Use ngrok URLs from terminal output

## 🎤 Voice Transcription & AI Processing

### How It Works
1. **Voice Capture**: Web Speech API captures user voice input
2. **LLM Processing**: Perplexity AI analyzes the transcript
3. **Structured Extraction**: Converts natural language to structured incident data:
   - **Title**: Brief incident description
   - **Description**: Clean, formatted incident details
   - **Injury Type**: Categorized (ERGONOMICS, STRUCK_BY, SLIP_TRIP_FALL, CAUGHT_IN, CUT_PUNCTURE, MOTOR_VEHICLE, MISC)
   - **Body Part**: Specific injured area (hand, back, leg, etc.)
   - **Severity**: Medical-grade classification (LOW, MEDIUM, HIGH, CRITICAL)
   - **Location**: Workplace location if mentioned
   - **Reporter Name**: Name of person reporting (if identified)
   - **Affected Party**: Name of person injured/affected (required field)

### 📱 Mobile Voice Transcription Setup

#### Method 1: ngrok (Recommended for Testing)
```bash
# Start both backend and frontend with ngrok
cd backend && ngrok start --config=ngrok-config.yml --all
```
- **Pros**: Works anywhere, easy to share, handles HTTPS automatically
- **Cons**: URLs change each restart, requires internet connection

#### Method 2: Local Network IP (Local WiFi only)
**Automatic Setup**: The app automatically detects your computer's network IP for mobile access.

1. **Desktop**: Uses `localhost:3001` (works on your computer)
2. **Mobile**: Automatically detects and uses your network IP (e.g., `192.168.1.100:3001`)
3. **No Configuration Needed**: Works out of the box on mobile devices

#### Requirements for Voice Transcription:
- **HTTPS Required**: Voice API requires secure connection (ngrok provides this automatically)
- **Perplexity API Key**: Must be configured in `backend/.env` for LLM processing
- **Microphone Permissions**: Browser must have microphone access
- **Stable Connection**: For real-time voice processing

#### Troubleshooting Voice Issues:
- **"Network error"**: Check that mobile and computer are on same WiFi (local) or internet connection (ngrok)
- **"Using placeholder-backend"**: Backend URL config not loaded - restart backend first
- **"No speech detected"**: Grant microphone permissions in mobile browser
- **"API processing failed"**: Check `PERPLEXITY_API_KEY` is set and valid
- **CORS errors**: See CORS troubleshooting section below

### Severity Classification Guidelines
- **LOW**: Minor bumps, scratches, small cuts
- **MEDIUM**: Noticeable pain, first aid needed
- **HIGH**: Significant pain, medical attention required
- **CRITICAL**: Emergency situations, broken bones, hospital visits

### Example
**Voice Input**: "Mike slipped and broke his back"
**Perplexity AI Output**: 
```json
{
  "title": "Mike slipped and broke his back",
  "description": "Mike sustained a broken back after slipping at work.",
  "injuryType": "SLIP_TRIP_FALL",
  "bodyPart": "back",
  "severity": "CRITICAL",
  "location": null,
  "reporterName": null,
  "affectedParty": "Mike"
}
```

## 📱 Mobile PWA Features

The application is designed as a Progressive Web App (PWA) with:
- Offline capability for critical functions
- Install-to-homescreen support  
- Push notifications for reminders (planned)
- Camera access for evidence capture
- Microphone access for voice recording

## 🔐 Security & Compliance

- **JWT Authentication**: Secure token-based auth
- **Role-Based Access**: Granular permissions system
- **Data Encryption**: Sensitive data protection
- **Audit Trails**: Complete action logging
- **HIPAA Considerations**: Medical data handling compliance
- **Anonymous Reporting**: Privacy-protected submissions with optional authentication

## 📊 Analytics & Reporting

### Key Metrics Tracked
- Total incidents reported
- Timeliness percentage (goal: 73% → 85%)
- Average reporting time
- Estimated cost savings (database ready)
- Credit distribution by type (database ready)
- Incident patterns and trends (planned)

### Export Capabilities
- FNOL (First Notice of Loss) data export (planned)
- Broker/carrier integration ready (planned)
- CSV/Excel report generation (planned)
- Compliance reporting templates (planned)

## 🧪 Testing Strategy

```bash
# Run backend tests
cd backend && npm test

# Run frontend tests  
cd frontend && npm test

# E2E testing
npm run test:e2e
```

## 📚 API Documentation

### Authentication Endpoints ✅
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration  
- `GET /api/auth/me` - Get current user
- `POST /api/auth/refresh` - Refresh JWT token

### Incident Endpoints ✅
- `GET /api/incidents` - List incidents (supports anonymous access)
- `POST /api/incidents` - Create incident (supports anonymous reporting)
- `GET /api/incidents/:id` - Get incident details (supports anonymous access)
- `DELETE /api/incidents/:id` - Delete incident (supports anonymous access)

### AI Processing Endpoints ✅
- `POST /api/process-transcript` - Process voice transcript with Perplexity AI

### Analytics Endpoints 🚧
- `GET /api/analytics` - Analytics routes (coming soon)

### Credit Endpoints 🚧
- `GET /api/credits` - Credit routes (coming soon)

### User Management Endpoints 🚧
- `GET /api/users` - User routes (coming soon)

### File Upload Endpoints 🚧
- `POST /api/upload` - Upload routes (coming soon)

### QR Code Endpoints 🚧
- `GET /api/qr/generate` - QR routes (coming soon)

## 🔄 Deployment

### Production Build
```bash
# Build frontend
cd frontend && npm run build

# Build backend
cd backend && npm run build
```

### Docker Deployment
```bash
docker-compose up -d
```

### Environment Setup
- Configure production database (SQLite file-based)
- Set secure JWT secrets
- Enable SSL/HTTPS
- Configure file storage (AWS S3, etc.)
- Set up monitoring and logging

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📈 Roadmap

### Phase 1: Core Features ✅
- [x] Mobile incident reporting
- [x] Authentication system
- [x] Basic gamification (database schema)
- [x] Role-based dashboards
- [x] Anonymous reporting support

### Phase 2: Advanced Features ✅
- [x] AI triage integration with Perplexity AI ✅
- [x] Voice transcription with LLM ✅
- [x] Intelligent severity classification ✅
- [x] Name extraction from transcripts ✅
- [x] HTTPS support for local development ✅
- [ ] QR code system 🚧
- [ ] Advanced analytics 🚧
- [ ] Push notifications 🚧

### Phase 3: Enterprise Features 📋
- [ ] Multi-company support
- [ ] Advanced integrations
- [ ] Compliance reporting
- [ ] Mobile app versions

## 🔧 Troubleshooting

### CORS Issues (Most Common)
- **"Access to fetch blocked by CORS policy"**: 
  1. **ngrok URL mismatch**: Check your ngrok URLs are current and matching
  2. **Backend not running**: Ensure backend server is running before frontend
  3. **Stale config**: Delete `frontend/public/ngrok-config.json` and restart ngrok
  4. **Restart both servers**: Stop both backend and frontend, restart backend first
- **"No 'Access-Control-Allow-Origin' header"**: Backend may not be accessible at the URL

### Voice Transcription Issues  
- **"Using placeholder-backend.ngrok.io"**: The actual backend URL isn't loading properly
  1. Restart the backend server first
  2. Wait for ngrok to start and generate the config file
  3. Refresh the frontend page
- **"Always returns low severity"**: Check that `PERPLEXITY_API_KEY` is set in `backend/.env`
- **"API error 400"**: Verify the API key is valid and has sufficient credits
- **"No structured data extracted"**: Ensure backend server is restarted after `.env` changes

### ngrok Specific Issues
- **URLs change each restart**: This is normal for free ngrok accounts
- **"Tunnel not found"**: ngrok process may have stopped, restart with `ngrok start --config=ngrok-config.yml --all`
- **"Invalid Host header"**: Add your ngrok domain to Vite's allowed hosts in `vite.config.ts`
- **502 Bad Gateway**: Backend server isn't running on the expected port

### Common Setup Issues
- **Environment variables not loading**: Restart backend server after creating `.env` file
- **Database connection errors**: Verify `DATABASE_URL` format and database is running
- **Frontend not connecting**: Check that `ngrok-config.json` exists and has correct backend URL
- **HTTPS not working**: Ensure SSL certificates exist in `backend/certificates/` directory

## 🚧 WIP/Potential Additions

The following features are mentioned in this README but are **not yet implemented**. They represent future development goals:

### **Gamification & Engagement System**
- **Credit Rewards**: Database schema exists but no actual credit earning/redemption logic
- **Leaderboards**: Competitive ranking system to encourage participation
- **Achievement Badges**: Recognition for safety milestones and reporting consistency
- **Progress Tracking**: Visual feedback on reporting goals and compliance

### **Multi-Role Dashboard System**
- **Employee Dashboard**: Personal incident history, credit balance, and reporting tools
- **Supervisor Dashboard**: Team incident overview, validation workflow, and approval system
- **Risk Services Dashboard**: Advanced reporting, compliance metrics, and insurance integration

### **Analytics & Business Intelligence**
- **Real-Time Metrics**: Live dashboard with incident counts, timeliness percentages, and trends
- **Cost Impact Analysis**: Database fields exist but no calculation/display logic
- **Compliance Reporting**: Automated generation of safety compliance documents
- **Export Capabilities**: FNOL data, CSV reports, and broker/carrier integration

### **Advanced AI Features**
- **Trend Analysis**: Identifies recurring safety issues and high-risk areas
- **Risk Recommendations**: AI-generated safety suggestions and prevention tips

### **Mobile PWA Features**
- **Push Notifications**: Reminders and updates for users
- **Offline Capability**: Currently limited - most features require internet connection

### **API Endpoints (Placeholder Routes)**
- **Analytics**: `/api/analytics` - Returns "coming soon" message
- **Credits**: `/api/credits` - Returns "coming soon" message  
- **Users**: `/api/users` - Returns "coming soon" message
- **Upload**: `/api/upload` - Returns "coming soon" message
- **QR Codes**: `/api/qr/generate` - Returns "coming soon" message

### **Supervisor & Validation Features**
- **Incident Validation**: No supervisor approval workflow implemented
- **Status Updates**: No incident status progression (REPORTED → IN_REVIEW → VALIDATED)
- **Team Management**: No supervisor team oversight capabilities

### **File Management**
- **Photo Storage**: Photos are captured but not stored/retrieved from database
- **Voice Recording Storage**: Voice files are captured but not stored/retrieved
- **File Upload System**: No actual file upload infrastructure

### **Testing & Quality Assurance**
- **Automated Tests**: No test suite implemented
- **E2E Testing**: No end-to-end testing framework
- **Performance Testing**: No load testing or performance monitoring

### **Production Features**
- **Multi-Company Support**: No company isolation or multi-tenant architecture
- **Advanced Integrations**: No third-party system integrations
- **Compliance Reporting**: No automated compliance document generation
- **Mobile App Versions**: No native mobile applications

---

**Note**: This section helps developers understand what's actually working vs. what's planned for future development. Features marked as "planned" or "coming soon" should not be relied upon in production environments.

## 📞 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Review documentation and API guides

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

Built with ❤️ for workplace safety and injury prevention.