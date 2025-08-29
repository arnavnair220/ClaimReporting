export enum Role {
  EMPLOYEE = 'EMPLOYEE',
  SUPERVISOR = 'SUPERVISOR',
  RISK_SERVICES = 'RISK_SERVICES'
}


export enum Severity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export enum IncidentStatus {
  REPORTED = 'REPORTED',
  IN_REVIEW = 'IN_REVIEW',
  VALIDATED = 'VALIDATED',
  ESCALATED = 'ESCALATED',
  CLOSED = 'CLOSED'
}

export enum CreditType {
  TIMELY_REPORT = 'TIMELY_REPORT',
  EARLY_REPORT = 'EARLY_REPORT',
  COMPLETE_DETAILS = 'COMPLETE_DETAILS',
  FOLLOW_UP = 'FOLLOW_UP',
  SAFETY_SUGGESTION = 'SAFETY_SUGGESTION'
}

export enum NotificationType {
  INCIDENT_REPORTED = 'INCIDENT_REPORTED',
  VALIDATION_REQUIRED = 'VALIDATION_REQUIRED',
  REMINDER = 'REMINDER',
  CREDIT_EARNED = 'CREDIT_EARNED',
  PATTERN_ALERT = 'PATTERN_ALERT'
}

export type InjuryType = 'ERGONOMICS' | 'STRUCK_BY' | 'SLIP_TRIP_FALL' | 'CAUGHT_IN' | 'CUT_PUNCTURE' | 'MOTOR_VEHICLE' | 'MISC';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  companyId?: string;
  departmentId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthUser extends Omit<User, 'password'> {
  token: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  companyId?: string;
  departmentId?: string;
}

export interface Company {
  id: string;
  name: string;
  industry?: string;
  size?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Department {
  id: string;
  name: string;
  companyId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Incident {
  id: string;
  title: string;
  description: string;
  severity: Severity;
  status: IncidentStatus;
  
  reportedById: string;
  supervisedById?: string;
  companyId: string;
  departmentId?: string;
  
  location?: string;
  coordinates?: string;
  injuryType?: InjuryType;
  bodyPart?: string;
  
  incidentDate: Date;
  reportedAt: Date;
  validatedAt?: Date;
  
  isAnonymous: boolean;
  isIncidentLog: boolean;
  
  // New fields for tracking report source (calculated automatically)
  isSelfReport: boolean;
  isSupervisorReport: boolean;
  
  photos: string[];
  voiceRecording?: string;
  
  aiTriageResult?: AITriageResult;
  riskScore?: number;
  
  estimatedSavings?: number;
  
  // New fields for anonymous reporting
  reporterName?: string;
  affectedParty?: string;
  
  // Backend includes these relations
  reportedBy?: {
    firstName: string;
    lastName: string;
    email: string;
  };
  company?: {
    name: string;
  };
  department?: {
    name: string;
  };
  
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateIncidentRequest {
  description: string;
  severity: Severity;
  
  location?: string;
  coordinates?: string;
  injuryType?: InjuryType;
  bodyPart?: string;
  
  incidentDate: Date;
  isAnonymous?: boolean;
  isIncidentLog?: boolean;
  
  // New fields for name tracking
  reporterName?: string;
  affectedParty: string;
}

export interface Credit {
  id: string;
  userId: string;
  incidentId?: string;
  amount: number;
  type: CreditType;
  description: string;
  earnedAt: Date;
}

export interface Notification {
  id: string;
  userId: string;
  incidentId?: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: Date;
}

export interface Example {
  id: string;
  title: string;
  description: string;
  injuryType: InjuryType;
  bodyPart?: string;
  severity: Severity;
  outcome: string;
  timeToReport?: number;
  complications: boolean;
  tags: string[];
  createdAt: Date;
}

export interface AITriageResult {
  riskScore: number;
  recommendations: string[];
  similarCases: string[];
  urgency: 'low' | 'medium' | 'high' | 'immediate';
  medicalAttentionNeeded: boolean;
  estimatedCost?: number;
}

export interface VoiceRecordingData {
  blob: Blob;
  transcript?: string;
  confidence?: number;
}

export interface QRCodeData {
  type: 'location' | 'equipment' | 'department';
  id: string;
  name: string;
  metadata?: Record<string, any>;
}

export interface AnalyticsData {
  totalIncidents: number;
  timelyReports: number;
  timelyReportPercentage: number;
  averageReportingTime: number;
  totalSavings: number;
  creditsByType: Record<CreditType, number>;
  incidentsByInjuryType: Record<string, number>;
  incidentsBySeverity: Record<Severity, number>;
  trendData: Array<{
    date: string;
    incidents: number;
    timelyReports: number;
  }>;
}

export interface DashboardStats {
  user: {
    totalReports: number;
    totalCredits: number;
    avgReportTime: number;
    rank?: number;
  };
  team?: {
    totalReports: number;
    timelyReportRate: number;
    totalCredits: number;
    topReporters: Array<{
      id: string;
      name: string;
      credits: number;
    }>;
  };
  company?: AnalyticsData;
}