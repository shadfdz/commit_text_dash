// API simulator for analytics data collection
// In a real application, this would be replaced with actual API endpoints

export interface ApiResponse {
  success: boolean;
  data?: any;
  error?: string;
}

class ApiSimulator {
  private baseUrl: string;
  private isOnline: boolean = true;

  constructor(baseUrl: string = '/api') {
    this.baseUrl = baseUrl;
    this.checkOnlineStatus();
  }

  private checkOnlineStatus(): void {
    // Simulate network status checking
    this.isOnline = navigator.onLine;
    
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.processOfflineQueue();
    });
    
    window.addEventListener('offline', () => {
      this.isOnline = false;
    });
  }

  // Simulate analytics endpoint
  async postAnalytics(data: any): Promise<ApiResponse> {
    if (!this.isOnline) {
      this.storeOffline(data);
      return { success: false, error: 'Offline - data queued' };
    }

    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 100 + Math.random() * 200));
      
      // Simulate occasional failures
      if (Math.random() < 0.05) { // 5% failure rate
        throw new Error('Simulated API error');
      }

      console.log('Analytics data sent:', data);
      return { success: true, data: { id: Date.now() } };
    } catch (error) {
      this.storeOffline(data);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  // Simulate performance metrics endpoint
  async postPerformance(data: any): Promise<ApiResponse> {
    if (!this.isOnline) {
      this.storeOffline(data, 'performance');
      return { success: false, error: 'Offline - data queued' };
    }

    try {
      await new Promise(resolve => setTimeout(resolve, 50 + Math.random() * 100));
      
      if (Math.random() < 0.03) { // 3% failure rate
        throw new Error('Simulated performance API error');
      }

      console.log('Performance data sent:', data);
      return { success: true, data: { id: Date.now() } };
    } catch (error) {
      this.storeOffline(data, 'performance');
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  // Get analytics summary
  async getAnalyticsSummary(timeRange: string = '24h'): Promise<ApiResponse> {
    try {
      await new Promise(resolve => setTimeout(resolve, 200 + Math.random() * 300));
      
      // Simulate summary data
      const summary = {
        totalRequests: Math.floor(Math.random() * 1000) + 100,
        uniqueUsers: Math.floor(Math.random() * 200) + 50,
        averageResponseTime: Math.floor(Math.random() * 500) + 100,
        errorRate: Math.random() * 0.1,
        topPages: [
          { page: '/', views: Math.floor(Math.random() * 500) + 200 },
          { page: '/about', views: Math.floor(Math.random() * 200) + 50 },
          { page: '/contact', views: Math.floor(Math.random() * 100) + 25 }
        ],
        hourlyDistribution: Array.from({ length: 24 }, (_, hour) => ({
          hour,
          requests: Math.floor(Math.random() * 50) + 10
        })),
        dailyStats: Array.from({ length: 7 }, (_, day) => ({
          date: new Date(Date.now() - day * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
          requests: Math.floor(Math.random() * 200) + 50,
          users: Math.floor(Math.random() * 50) + 20
        }))
      };

      return { success: true, data: summary };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  // Store data offline for later processing
  private storeOffline(data: any, type: string = 'analytics'): void {
    const key = `offline_${type}_queue`;
    const queue = JSON.parse(localStorage.getItem(key) || '[]');
    queue.push({
      ...data,
      timestamp: Date.now(),
      retryCount: 0
    });
    localStorage.setItem(key, JSON.stringify(queue));
  }

  // Process offline queue when back online
  private async processOfflineQueue(): Promise<void> {
    const analyticsQueue = JSON.parse(localStorage.getItem('offline_analytics_queue') || '[]');
    const performanceQueue = JSON.parse(localStorage.getItem('offline_performance_queue') || '[]');

    // Process analytics queue
    for (const item of analyticsQueue) {
      try {
        const response = await this.postAnalytics(item);
        if (response.success) {
          // Remove from queue
          const updatedQueue = analyticsQueue.filter((q: any) => q !== item);
          localStorage.setItem('offline_analytics_queue', JSON.stringify(updatedQueue));
        } else {
          // Increment retry count
          item.retryCount = (item.retryCount || 0) + 1;
          if (item.retryCount > 3) {
            // Remove after 3 retries
            const updatedQueue = analyticsQueue.filter((q: any) => q !== item);
            localStorage.setItem('offline_analytics_queue', JSON.stringify(updatedQueue));
          }
        }
      } catch (error) {
        console.warn('Failed to process offline analytics item:', error);
      }
    }

    // Process performance queue
    for (const item of performanceQueue) {
      try {
        const response = await this.postPerformance(item);
        if (response.success) {
          const updatedQueue = performanceQueue.filter((q: any) => q !== item);
          localStorage.setItem('offline_performance_queue', JSON.stringify(updatedQueue));
        } else {
          item.retryCount = (item.retryCount || 0) + 1;
          if (item.retryCount > 3) {
            const updatedQueue = performanceQueue.filter((q: any) => q !== item);
            localStorage.setItem('offline_performance_queue', JSON.stringify(updatedQueue));
          }
        }
      } catch (error) {
        console.warn('Failed to process offline performance item:', error);
      }
    }
  }

  // Get offline queue status
  getOfflineQueueStatus(): { analytics: number; performance: number } {
    const analyticsQueue = JSON.parse(localStorage.getItem('offline_analytics_queue') || '[]');
    const performanceQueue = JSON.parse(localStorage.getItem('offline_performance_queue') || '[]');
    
    return {
      analytics: analyticsQueue.length,
      performance: performanceQueue.length
    };
  }

  // Clear offline queues
  clearOfflineQueues(): void {
    localStorage.removeItem('offline_analytics_queue');
    localStorage.removeItem('offline_performance_queue');
  }
}

export const apiSimulator = new ApiSimulator();
