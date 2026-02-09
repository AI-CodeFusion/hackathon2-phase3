// utils/securityLogger.ts

// Types for security events
type SecurityEventType = 
  | 'login_attempt'
  | 'login_success'
  | 'login_failure'
  | 'logout'
  | 'token_refresh'
  | 'token_refresh_failure'
  | 'unauthorized_access'
  | 'account_locked'
  | 'password_reset_request'
  | 'session_timeout';

interface SecurityEvent {
  type: SecurityEventType;
  timestamp: Date;
  userId?: string;
  ip?: string;
  userAgent?: string;
  details?: string;
}

// In-memory storage for security events (in production, this would be sent to a logging service)
let securityEvents: SecurityEvent[] = [];

// Function to log security events
export const logSecurityEvent = (event: Omit<SecurityEvent, 'timestamp'>) => {
  const securityEvent: SecurityEvent = {
    ...event,
    timestamp: new Date(),
  };

  // Add to in-memory storage
  securityEvents.push(securityEvent);

  // In a real application, you would send this to a logging service
  console.log('[SECURITY EVENT]', securityEvent);

  // For demonstration, we'll keep only the last 100 events
  if (securityEvents.length > 100) {
    securityEvents = securityEvents.slice(-100);
  }
};

// Function to track failed login attempts
export const trackFailedLoginAttempt = (email: string, ip?: string, details?: string) => {
  logSecurityEvent({
    type: 'login_failure',
    userId: email, // Using email as identifier for failed attempts
    ip,
    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
    details: details || 'Failed login attempt',
  });
};

// Function to track successful logins
export const trackSuccessfulLogin = (userId: string, ip?: string) => {
  logSecurityEvent({
    type: 'login_success',
    userId,
    ip,
    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
  });
};

// Function to track logouts
export const trackLogout = (userId: string, ip?: string) => {
  logSecurityEvent({
    type: 'logout',
    userId,
    ip,
    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
  });
};

// Function to track unauthorized access attempts
export const trackUnauthorizedAccess = (userId: string | undefined, endpoint: string, ip?: string) => {
  logSecurityEvent({
    type: 'unauthorized_access',
    userId: userId,
    ip,
    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
    details: `Attempted access to ${endpoint}`,
  });
};

// Function to get recent security events (for monitoring/debugging)
export const getRecentSecurityEvents = (limit: number = 10): SecurityEvent[] => {
  return securityEvents.slice(-limit).reverse();
};

// Function to check if a user has too many failed attempts (basic rate limiting)
export const hasTooManyFailedAttempts = (email: string, minutes: number = 15, maxAttempts: number = 5): boolean => {
  const since = new Date(Date.now() - minutes * 60 * 1000);
  const recentFailures = securityEvents.filter(event => 
    event.type === 'login_failure' &&
    event.userId === email &&
    event.timestamp > since
  );

  return recentFailures.length >= maxAttempts;
};