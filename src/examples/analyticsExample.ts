// Example usage of the analytics system
import { analytics } from '../utils/analytics';
import { performanceMonitor } from '../utils/performanceMonitor';
import { dataStorage } from '../utils/dataStorage';
import { apiSimulator } from '../utils/apiSimulator';

// Example: Basic analytics tracking
export const trackUserJourney = () => {
  // Track page view
  analytics.trackPageView('/dashboard');
  
  // Track user interaction
  analytics.trackEvent('button_click', {
    buttonName: 'export_data',
    section: 'dashboard'
  });
  
  // Track form submission
  analytics.trackFormSubmit('user_preferences', {
    theme: 'dark',
    notifications: true,
    language: 'en'
  });
  
  // Track custom event
  analytics.trackEvent('feature_used', {
    feature: 'advanced_search',
    filters: ['date', 'category'],
    results: 25
  });
};

// Example: Performance monitoring
export const trackPerformanceMetrics = () => {
  // Mark start of operation
  performanceMonitor.mark('data-processing-start');
  
  // Simulate some work
  setTimeout(() => {
    // Measure operation duration
    const duration = performanceMonitor.measure(
      'data-processing',
      'data-processing-start'
    );
    
    // Track interaction performance
    performanceMonitor.trackInteraction(
      'data-processing',
      'complete',
      duration
    );
    
    console.log(`Data processing took ${duration}ms`);
  }, 1000);
};

// Example: Error tracking
export const trackErrors = () => {
  try {
    // Some operation that might fail
    throw new Error('Simulated error');
  } catch (error) {
    // Track the error
    analytics.trackError(error as Error, 'data_processing');
  }
};

// Example: Get analytics data
export const getAnalyticsData = async () => {
  try {
    // Get traffic statistics for last 24 hours
    const endDate = new Date();
    const startDate = new Date(Date.now() - 24 * 60 * 60 * 1000);
    
    const stats = await dataStorage.getTrafficStats(startDate, endDate);
    console.log('Traffic stats:', stats);
    
    // Get performance report
    const performanceReport = performanceMonitor.getPerformanceReport();
    console.log('Performance report:', performanceReport);
    
    // Get session data
    const sessionData = analytics.getSessionData();
    console.log('Session data:', sessionData);
    
  } catch (error) {
    console.error('Failed to get analytics data:', error);
  }
};

// Example: API simulation
export const testApiSimulation = async () => {
  try {
    // Test analytics API
    const analyticsResponse = await apiSimulator.postAnalytics({
      event: 'test_event',
      timestamp: Date.now()
    });
    console.log('Analytics API response:', analyticsResponse);
    
    // Test performance API
    const performanceResponse = await apiSimulator.postPerformance({
      metric: 'test_metric',
      value: 100,
      timestamp: Date.now()
    });
    console.log('Performance API response:', performanceResponse);
    
    // Get analytics summary
    const summary = await apiSimulator.getAnalyticsSummary('24h');
    console.log('Analytics summary:', summary);
    
  } catch (error) {
    console.error('API simulation failed:', error);
  }
};

// Example: Configuration management
export const manageConfiguration = () => {
  // Check if analytics is enabled
  const config = analytics.getSessionData();
  console.log('Analytics enabled:', config);
  
  // Opt out of analytics
  analytics.optOut();
  console.log('User opted out of analytics');
  
  // Opt back in
  analytics.optIn();
  console.log('User opted back into analytics');
};

// Example: Offline support
export const testOfflineSupport = () => {
  // Simulate offline scenario
  const originalOnline = navigator.onLine;
  Object.defineProperty(navigator, 'onLine', {
    writable: true,
    value: false
  });
  
  // Track events while "offline"
  analytics.trackEvent('offline_event', { test: true });
  performanceMonitor.trackInteraction('offline_test', 'click', 100);
  
  // Check offline queue
  const queueStatus = apiSimulator.getOfflineQueueStatus();
  console.log('Offline queue status:', queueStatus);
  
  // Restore online status
  Object.defineProperty(navigator, 'onLine', {
    writable: true,
    value: originalOnline
  });
  
  // Process offline queue
  console.log('Processing offline queue...');
};

// Example: Custom performance marks
export const trackCustomPerformance = () => {
  // Mark start of critical operation
  performanceMonitor.mark('critical-operation-start');
  
  // Simulate critical operation
  const criticalOperation = () => {
    // Some intensive work
    for (let i = 0; i < 1000000; i++) {
      Math.random();
    }
  };
  
  criticalOperation();
  
  // Mark end and measure
  performanceMonitor.mark('critical-operation-end');
  const duration = performanceMonitor.measure(
    'critical-operation',
    'critical-operation-start',
    'critical-operation-end'
  );
  
  console.log(`Critical operation took ${duration}ms`);
  
  // Track the performance
  performanceMonitor.trackInteraction(
    'critical-operation',
    'complete',
    duration
  );
};

// Example: Batch analytics operations
export const batchAnalyticsOperations = () => {
  const events = [
    { name: 'page_view', data: { page: '/home' } },
    { name: 'button_click', data: { button: 'cta' } },
    { name: 'form_submit', data: { form: 'contact' } }
  ];
  
  // Track multiple events
  events.forEach(event => {
    analytics.trackEvent(event.name, event.data);
  });
  
  console.log('Batch analytics operations completed');
};

// Example: Privacy and compliance
export const handlePrivacyCompliance = () => {
  // Check if user has opted out
  const hasOptedOut = localStorage.getItem('analytics_opt_out') === 'true';
  
  if (hasOptedOut) {
    console.log('User has opted out of analytics');
    return;
  }
  
  // Show privacy notice (in real app, this would be a modal)
  console.log('Analytics tracking is enabled. Data is stored locally and anonymized.');
  
  // Allow user to opt out
  const userWantsToOptOut = confirm('Do you want to opt out of analytics?');
  if (userWantsToOptOut) {
    analytics.optOut();
    console.log('User opted out of analytics');
  }
};

// Export all examples
export const analyticsExamples = {
  trackUserJourney,
  trackPerformanceMetrics,
  trackErrors,
  getAnalyticsData,
  testApiSimulation,
  manageConfiguration,
  testOfflineSupport,
  trackCustomPerformance,
  batchAnalyticsOperations,
  handlePrivacyCompliance
};
