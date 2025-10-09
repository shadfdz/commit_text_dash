// Analytics and logging types
export interface RequestLog {
  id: string;
  timestamp: number;
  sessionId: string;
  userId?: string;
  userAgent: string;
  ip?: string;
  endpoint: string;
  method: string;
  statusCode: number;
  responseTime: number;
  requestSize: number;
  responseSize: number;
  referrer?: string;
  userLanguage: string;
  timezone: string;
}

export interface UserInteraction {
  id: string;
  timestamp: number;
  sessionId: string;
  userId?: string;
  eventType: 'page_view' | 'form_submit' | 'button_click' | 'error' | 'performance';
  eventName: string;
  eventData: Record<string, any>;
  pageUrl: string;
  userAgent: string;
}

export interface PerformanceMetrics {
  id: string;
  timestamp: number;
  sessionId: string;
  userId?: string;
  pageLoadTime: number;
  domContentLoaded: number;
  firstContentfulPaint: number;
  largestContentfulPaint: number;
  firstInputDelay: number;
  cumulativeLayoutShift: number;
  memoryUsage?: number;
  connectionType?: string;
  devicePixelRatio: number;
  viewportWidth: number;
  viewportHeight: number;
}

export interface TrafficStats {
  totalRequests: number;
  uniqueUsers: number;
  averageResponseTime: number;
  errorRate: number;
  topPages: Array<{ page: string; views: number }>;
  topUserAgents: Array<{ userAgent: string; count: number }>;
  hourlyDistribution: Array<{ hour: number; requests: number }>;
  dailyStats: Array<{ date: string; requests: number; users: number }>;
}

export interface SessionData {
  sessionId: string;
  userId?: string;
  startTime: number;
  lastActivity: number;
  pageViews: number;
  interactions: number;
  userAgent: string;
  ip?: string;
  referrer?: string;
  country?: string;
  city?: string;
  device: {
    type: string;
    os: string;
    browser: string;
  };
}
