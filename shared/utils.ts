import { CreditType, Severity } from './types';

export const calculateCreditsForTimeliness = (reportTime: Date, incidentDate: Date): number => {
  const hoursToReport = Math.abs(reportTime.getTime() - incidentDate.getTime()) / (1000 * 60 * 60);
  
  if (hoursToReport <= 1) return 50;
  if (hoursToReport <= 4) return 30;
  if (hoursToReport <= 24) return 20;
  if (hoursToReport <= 72) return 10;
  return 5;
};

export const calculateEstimatedSavings = (
  severity: Severity,
  reportTime: Date,
  incidentDate: Date
): number => {
  const baselineByType: Record<Severity, number> = {
    [Severity.LOW]: 500,
    [Severity.MEDIUM]: 2500,
    [Severity.HIGH]: 15000,
    [Severity.CRITICAL]: 50000
  };
  
  const baseCost = baselineByType[severity];
  const hoursToReport = Math.abs(reportTime.getTime() - incidentDate.getTime()) / (1000 * 60 * 60);
  
  if (hoursToReport <= 1) return baseCost * 0.8;
  if (hoursToReport <= 4) return baseCost * 0.6;
  if (hoursToReport <= 24) return baseCost * 0.4;
  if (hoursToReport <= 72) return baseCost * 0.2;
  return 0;
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount);
};

export const formatTimeAgo = (date: Date): string => {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  
  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
};

export const getSeverityColor = (severity: Severity): string => {
  switch (severity) {
    case Severity.LOW: return 'text-green-600 bg-green-50';
    case Severity.MEDIUM: return 'text-yellow-600 bg-yellow-50';
    case Severity.HIGH: return 'text-orange-600 bg-orange-50';
    case Severity.CRITICAL: return 'text-red-600 bg-red-50';
  }
};


export const getCreditTypeDescription = (type: CreditType): string => {
  switch (type) {
    case CreditType.TIMELY_REPORT: return 'Reported within deadline';
    case CreditType.EARLY_REPORT: return 'Reported early';
    case CreditType.COMPLETE_DETAILS: return 'Provided complete information';
    case CreditType.FOLLOW_UP: return 'Followed up on incident';
    case CreditType.SAFETY_SUGGESTION: return 'Provided safety suggestion';
  }
};

export const generateQRCodeValue = (type: string, id: string, name: string): string => {
  return JSON.stringify({ type, id, name, timestamp: Date.now() });
};

export const parseQRCodeValue = (value: string) => {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password: string): boolean => {
  return password.length >= 6;
};

export const getProgressSteps = () => [
  { id: 1, name: 'Basic Info', description: 'What happened?' },
  { id: 2, name: 'Details', description: 'When and where?' },
  { id: 3, name: 'Assessment', description: 'Severity and type' },
  { id: 4, name: 'Evidence', description: 'Photos and audio (optional)' },
  { id: 5, name: 'Review', description: 'Confirm and submit' }
];

export const debounce = <T extends (...args: any[]) => void>(
  func: T,
  delay: number
): ((...args: Parameters<T>) => void) => {
  let timeoutId: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
};