// Performance monitoring utilities
import { apiSimulator } from './apiSimulator';

export interface PerformanceEntry {
  name: string;
  entryType: string;
  startTime: number;
  duration: number;
  timestamp: number;
}

export interface PerformanceReport {
  timestamp: number;
  sessionId: string;
  pageUrl: string;
  metrics: {
    // Core Web Vitals
    lcp?: number; // Largest Contentful Paint
    fid?: number; // First Input Delay
    cls?: number; // Cumulative Layout Shift
    fcp?: number; // First Contentful Paint
    ttfb?: number; // Time to First Byte
    
    // Navigation timing
    domContentLoaded?: number;
    loadComplete?: number;
    domInteractive?: number;
    
    // Resource timing
    resourceCount: number;
    totalResourceSize: number;
    
    // Memory usage
    memoryUsed?: number;
    memoryTotal?: number;
    
    // Network information
    connectionType?: string;
    effectiveType?: string;
    downlink?: number;
    rtt?: number;
  };
}

class PerformanceMonitor {
  private observer: PerformanceObserver | null = null;
  private sessionId: string;
  private isEnabled: boolean = true;

  constructor() {
    this.sessionId = this.generateSessionId();
    this.initializeObserver();
  }

  private generateSessionId(): string {
    return `perf_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private initializeObserver(): void {
    if (typeof window === 'undefined' || !('PerformanceObserver' in window)) {
      return;
    }

    try {
      this.observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        this.processEntries(entries);
      });

      // Observe different types of performance entries
      this.observer.observe({ entryTypes: ['navigation', 'paint', 'largest-contentful-paint', 'first-input', 'layout-shift'] });
    } catch (error) {
      console.warn('Performance monitoring not supported:', error);
    }
  }

  private processEntries(entries: PerformanceEntry[]): void {
    if (!this.isEnabled) return;

    entries.forEach(entry => {
      this.trackPerformanceEntry(entry);
    });
  }

  private trackPerformanceEntry(entry: PerformanceEntry): void {
    // Track specific performance metrics
    switch (entry.entryType) {
      case 'navigation':
        this.trackNavigationTiming(entry);
        break;
      case 'paint':
        this.trackPaintTiming(entry);
        break;
      case 'largest-contentful-paint':
        this.trackLCP(entry);
        break;
      case 'first-input':
        this.trackFID(entry);
        break;
      case 'layout-shift':
        this.trackCLS(entry);
        break;
    }
  }

  private trackNavigationTiming(entry: PerformanceEntry): void {
    const navEntry = entry as PerformanceNavigationTiming;
    
    const metrics = {
      domContentLoaded: navEntry.domContentLoadedEventEnd - navEntry.domContentLoadedEventStart,
      loadComplete: navEntry.loadEventEnd - navEntry.loadEventStart,
      domInteractive: navEntry.domInteractive - navEntry.navigationStart,
      ttfb: navEntry.responseStart - navEntry.requestStart
    };

    this.sendMetrics('navigation', metrics);
  }

  private trackPaintTiming(entry: PerformanceEntry): void {
    if (entry.name === 'first-contentful-paint') {
      this.sendMetrics('fcp', { fcp: entry.startTime });
    }
  }

  private trackLCP(entry: PerformanceEntry): void {
    this.sendMetrics('lcp', { lcp: entry.startTime });
  }

  private trackFID(entry: PerformanceEntry): void {
    this.sendMetrics('fid', { fid: entry.processingStart - entry.startTime });
  }

  private trackCLS(entry: PerformanceEntry): void {
    if (!entry.hadRecentInput) {
      this.sendMetrics('cls', { cls: entry.value });
    }
  }

  // Get comprehensive performance report
  getPerformanceReport(): PerformanceReport {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    const resources = performance.getEntriesByType('resource');
    const memory = (performance as any).memory;

    return {
      timestamp: Date.now(),
      sessionId: this.sessionId,
      pageUrl: window.location.href,
      metrics: {
        // Navigation timing
        domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
        loadComplete: navigation.loadEventEnd - navigation.loadEventStart,
        domInteractive: navigation.domInteractive - navigation.navigationStart,
        ttfb: navigation.responseStart - navigation.requestStart,
        
        // Resource metrics
        resourceCount: resources.length,
        totalResourceSize: resources.reduce((total, resource) => {
          return total + (resource.transferSize || 0);
        }, 0),
        
        // Memory usage
        memoryUsed: memory?.usedJSHeapSize,
        memoryTotal: memory?.totalJSHeapSize,
        
        // Network information
        connectionType: (navigator as any).connection?.type,
        effectiveType: (navigator as any).connection?.effectiveType,
        downlink: (navigator as any).connection?.downlink,
        rtt: (navigator as any).connection?.rtt
      }
    };
  }

  // Track custom performance marks
  mark(name: string): void {
    if (typeof performance !== 'undefined' && performance.mark) {
      performance.mark(name);
    }
  }

  // Measure performance between marks
  measure(name: string, startMark: string, endMark?: string): number {
    if (typeof performance !== 'undefined' && performance.measure) {
      try {
        performance.measure(name, startMark, endMark);
        const measures = performance.getEntriesByName(name, 'measure');
        return measures.length > 0 ? measures[0].duration : 0;
      } catch (error) {
        console.warn('Performance measure failed:', error);
        return 0;
      }
    }
    return 0;
  }

  // Track page load performance
  trackPageLoad(): void {
    if (typeof window === 'undefined') return;

    window.addEventListener('load', () => {
      setTimeout(() => {
        const report = this.getPerformanceReport();
        this.sendMetrics('page_load', report.metrics);
      }, 1000);
    });
  }

  // Track user interactions performance
  trackInteraction(element: string, action: string, duration: number): void {
    this.sendMetrics('interaction', {
      element,
      action,
      duration,
      timestamp: Date.now()
    });
  }

  private async sendMetrics(type: string, metrics: Record<string, any>): Promise<void> {
    try {
      const data = {
        type,
        timestamp: Date.now(),
        sessionId: this.sessionId,
        pageUrl: window.location.href,
        metrics
      };

      // Store locally for offline support
      const stored = JSON.parse(localStorage.getItem('performance_queue') || '[]');
      stored.push(data);
      localStorage.setItem('performance_queue', JSON.stringify(stored));

      // Try to send to server using API simulator
      const response = await apiSimulator.postPerformance(data);
      
      if (response.success) {
        // Clear sent data from queue
        localStorage.removeItem('performance_queue');
      } else {
        console.warn('Performance metrics failed to send:', response.error);
      }
    } catch (error) {
      console.warn('Performance metrics failed to send:', error);
    }
  }

  // Enable/disable monitoring
  enable(): void {
    this.isEnabled = true;
  }

  disable(): void {
    this.isEnabled = false;
  }

  // Cleanup
  destroy(): void {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
  }
}

export const performanceMonitor = new PerformanceMonitor();

// Initialize performance monitoring
if (typeof window !== 'undefined') {
  performanceMonitor.trackPageLoad();
}
