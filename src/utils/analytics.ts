import { RequestLog, UserInteraction, PerformanceMetrics, SessionData } from '../types/analytics';
import { apiSimulator } from './apiSimulator';

// Analytics tracking utility
class AnalyticsTracker {
  private sessionId: string;
  private userId?: string;
  private startTime: number;
  private isEnabled: boolean = true;

  constructor() {
    this.sessionId = this.generateSessionId();
    this.startTime = Date.now();
    this.loadUserPreferences();
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private loadUserPreferences(): void {
    // Check if user has opted out of analytics
    const optOut = localStorage.getItem('analytics_opt_out');
    this.isEnabled = optOut !== 'true';
  }

  // Track page views
  trackPageView(pageUrl: string = window.location.href): void {
    if (!this.isEnabled) return;

    const interaction: UserInteraction = {
      id: this.generateId(),
      timestamp: Date.now(),
      sessionId: this.sessionId,
      userId: this.userId,
      eventType: 'page_view',
      eventName: 'page_view',
      eventData: {
        page: pageUrl,
        title: document.title,
        referrer: document.referrer
      },
      pageUrl,
      userAgent: navigator.userAgent
    };

    this.sendToAnalytics(interaction);
  }

  // Track user interactions
  trackEvent(eventName: string, eventData: Record<string, any> = {}): void {
    if (!this.isEnabled) return;

    const interaction: UserInteraction = {
      id: this.generateId(),
      timestamp: Date.now(),
      sessionId: this.sessionId,
      userId: this.userId,
      eventType: 'button_click',
      eventName,
      eventData,
      pageUrl: window.location.href,
      userAgent: navigator.userAgent
    };

    this.sendToAnalytics(interaction);
  }

  // Track form submissions
  trackFormSubmit(formName: string, formData: Record<string, any> = {}): void {
    if (!this.isEnabled) return;

    const interaction: UserInteraction = {
      id: this.generateId(),
      timestamp: Date.now(),
      sessionId: this.sessionId,
      userId: this.userId,
      eventType: 'form_submit',
      eventName: 'form_submit',
      eventData: {
        formName,
        ...formData
      },
      pageUrl: window.location.href,
      userAgent: navigator.userAgent
    };

    this.sendToAnalytics(interaction);
  }

  // Track performance metrics
  trackPerformance(): void {
    if (!this.isEnabled) return;

    // Wait for performance metrics to be available
    setTimeout(() => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      const paintEntries = performance.getEntriesByType('paint');
      
      const metrics: PerformanceMetrics = {
        id: this.generateId(),
        timestamp: Date.now(),
        sessionId: this.sessionId,
        userId: this.userId,
        pageLoadTime: navigation.loadEventEnd - navigation.loadEventStart,
        domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
        firstContentfulPaint: paintEntries.find(entry => entry.name === 'first-contentful-paint')?.startTime || 0,
        largestContentfulPaint: 0, // Would need LCP API
        firstInputDelay: 0, // Would need FID API
        cumulativeLayoutShift: 0, // Would need CLS API
        memoryUsage: (performance as any).memory?.usedJSHeapSize,
        connectionType: (navigator as any).connection?.effectiveType,
        devicePixelRatio: window.devicePixelRatio,
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight
      };

      this.sendToAnalytics(metrics);
    }, 1000);
  }

  // Track errors
  trackError(error: Error, context: string = ''): void {
    if (!this.isEnabled) return;

    const interaction: UserInteraction = {
      id: this.generateId(),
      timestamp: Date.now(),
      sessionId: this.sessionId,
      userId: this.userId,
      eventType: 'error',
      eventName: 'error',
      eventData: {
        errorMessage: error.message,
        errorStack: error.stack,
        context,
        url: window.location.href
      },
      pageUrl: window.location.href,
      userAgent: navigator.userAgent
    };

    this.sendToAnalytics(interaction);
  }

  // Track API requests
  trackRequest(endpoint: string, method: string, statusCode: number, responseTime: number, requestSize: number, responseSize: number): void {
    if (!this.isEnabled) return;

    const requestLog: RequestLog = {
      id: this.generateId(),
      timestamp: Date.now(),
      sessionId: this.sessionId,
      userId: this.userId,
      userAgent: navigator.userAgent,
      endpoint,
      method,
      statusCode,
      responseTime,
      requestSize,
      responseSize,
      referrer: document.referrer,
      userLanguage: navigator.language,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
    };

    this.sendToAnalytics(requestLog);
  }

  private generateId(): string {
    return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private async sendToAnalytics(data: any): Promise<void> {
    try {
      // Store locally first (for offline support)
      const stored = JSON.parse(localStorage.getItem('analytics_queue') || '[]');
      stored.push(data);
      localStorage.setItem('analytics_queue', JSON.stringify(stored));

      // Try to send to analytics endpoint using API simulator
      const response = await apiSimulator.postAnalytics(data);
      
      if (response.success) {
        // Clear sent data from queue
        localStorage.removeItem('analytics_queue');
      } else {
        console.warn('Analytics tracking failed:', response.error);
      }
    } catch (error) {
      console.warn('Analytics tracking failed:', error);
    }
  }

  // Get session data
  getSessionData(): SessionData {
    return {
      sessionId: this.sessionId,
      userId: this.userId,
      startTime: this.startTime,
      lastActivity: Date.now(),
      pageViews: 0, // Would be tracked separately
      interactions: 0, // Would be tracked separately
      userAgent: navigator.userAgent,
      referrer: document.referrer,
      device: {
        type: this.getDeviceType(),
        os: this.getOperatingSystem(),
        browser: this.getBrowser()
      }
    };
  }

  private getDeviceType(): string {
    const userAgent = navigator.userAgent;
    if (/tablet|ipad|playbook|silk/i.test(userAgent)) return 'tablet';
    if (/mobile|iphone|ipod|android|blackberry|opera|mini|windows\sce|palm|smartphone|iemobile/i.test(userAgent)) return 'mobile';
    return 'desktop';
  }

  private getOperatingSystem(): string {
    const userAgent = navigator.userAgent;
    if (userAgent.indexOf('Win') !== -1) return 'Windows';
    if (userAgent.indexOf('Mac') !== -1) return 'MacOS';
    if (userAgent.indexOf('Linux') !== -1) return 'Linux';
    if (userAgent.indexOf('Android') !== -1) return 'Android';
    if (userAgent.indexOf('iOS') !== -1) return 'iOS';
    return 'Unknown';
  }

  private getBrowser(): string {
    const userAgent = navigator.userAgent;
    if (userAgent.indexOf('Chrome') !== -1) return 'Chrome';
    if (userAgent.indexOf('Firefox') !== -1) return 'Firefox';
    if (userAgent.indexOf('Safari') !== -1) return 'Safari';
    if (userAgent.indexOf('Edge') !== -1) return 'Edge';
    return 'Unknown';
  }

  // Opt out of analytics
  optOut(): void {
    this.isEnabled = false;
    localStorage.setItem('analytics_opt_out', 'true');
  }

  // Opt in to analytics
  optIn(): void {
    this.isEnabled = true;
    localStorage.removeItem('analytics_opt_out');
  }
}

export const analytics = new AnalyticsTracker();

// Initialize analytics on page load
if (typeof window !== 'undefined') {
  analytics.trackPageView();
  analytics.trackPerformance();
  
  // Track unhandled errors
  window.addEventListener('error', (event) => {
    analytics.trackError(event.error, 'unhandled_error');
  });
  
  // Track unhandled promise rejections
  window.addEventListener('unhandledrejection', (event) => {
    analytics.trackError(new Error(event.reason), 'unhandled_promise_rejection');
  });
}
