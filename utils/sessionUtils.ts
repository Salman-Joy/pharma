import { SESSION_DURATION } from './constants';

export interface SessionData {
  userId: string;
  timestamp: number;
}

export const getSessionData = (): SessionData | null => {
  if (typeof window === 'undefined') return null;
  
  try {
    const sessionData = localStorage.getItem('sessionData');
    return sessionData ? JSON.parse(sessionData) : null;
  } catch {
    return null;
  }
};

export const updateSessionData = (userId: string): string => {
  const sessionId = `${userId}_${Date.now()}`;
  const sessionData: SessionData = {
    userId,
    timestamp: Date.now(),
  };
  
  if (typeof window !== 'undefined') {
    localStorage.setItem('sessionData', JSON.stringify(sessionData));
    localStorage.setItem('sessionId', sessionId);
  }
  
  return sessionId;
};

export const clearSessionData = (): void => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('sessionData');
    localStorage.removeItem('sessionId');
  }
};

export const isSessionValid = (sessionId: string | null): boolean => {
  if (!sessionId) return false;
  
  const sessionData = getSessionData();
  if (!sessionData) return false;
  
  const now = Date.now();
  const isExpired = now - sessionData.timestamp > SESSION_DURATION;
  
  if (isExpired) {
    clearSessionData();
    return false;
  }
  
  return true;
};