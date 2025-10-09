// Data persistence layer for analytics and logging
import { RequestLog, UserInteraction, PerformanceMetrics, SessionData, TrafficStats } from '../types/analytics';

export interface StorageConfig {
  maxItems: number;
  retentionDays: number;
  compressionEnabled: boolean;
}

class DataStorage {
  private config: StorageConfig;
  private dbName: string = 'analytics_db';
  private version: number = 1;

  constructor(config: StorageConfig = {
    maxItems: 10000,
    retentionDays: 30,
    compressionEnabled: true
  }) {
    this.config = config;
    this.initializeDB();
  }

  private async initializeDB(): Promise<void> {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      console.warn('IndexedDB not supported, using localStorage fallback');
      return;
    }

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Create object stores for different data types
        if (!db.objectStoreNames.contains('requestLogs')) {
          const requestStore = db.createObjectStore('requestLogs', { keyPath: 'id' });
          requestStore.createIndex('timestamp', 'timestamp');
          requestStore.createIndex('sessionId', 'sessionId');
        }

        if (!db.objectStoreNames.contains('userInteractions')) {
          const interactionStore = db.createObjectStore('userInteractions', { keyPath: 'id' });
          interactionStore.createIndex('timestamp', 'timestamp');
          interactionStore.createIndex('sessionId', 'sessionId');
          interactionStore.createIndex('eventType', 'eventType');
        }

        if (!db.objectStoreNames.contains('performanceMetrics')) {
          const performanceStore = db.createObjectStore('performanceMetrics', { keyPath: 'id' });
          performanceStore.createIndex('timestamp', 'timestamp');
          performanceStore.createIndex('sessionId', 'sessionId');
        }

        if (!db.objectStoreNames.contains('sessions')) {
          const sessionStore = db.createObjectStore('sessions', { keyPath: 'sessionId' });
          sessionStore.createIndex('startTime', 'startTime');
        }
      };
    });
  }

  // Store request logs
  async storeRequestLog(log: RequestLog): Promise<void> {
    try {
      if (this.isIndexedDBSupported()) {
        await this.storeInIndexedDB('requestLogs', log);
      } else {
        this.storeInLocalStorage('requestLogs', log);
      }
    } catch (error) {
      console.error('Failed to store request log:', error);
    }
  }

  // Store user interactions
  async storeUserInteraction(interaction: UserInteraction): Promise<void> {
    try {
      if (this.isIndexedDBSupported()) {
        await this.storeInIndexedDB('userInteractions', interaction);
      } else {
        this.storeInLocalStorage('userInteractions', interaction);
      }
    } catch (error) {
      console.error('Failed to store user interaction:', error);
    }
  }

  // Store performance metrics
  async storePerformanceMetrics(metrics: PerformanceMetrics): Promise<void> {
    try {
      if (this.isIndexedDBSupported()) {
        await this.storeInIndexedDB('performanceMetrics', metrics);
      } else {
        this.storeInLocalStorage('performanceMetrics', metrics);
      }
    } catch (error) {
      console.error('Failed to store performance metrics:', error);
    }
  }

  // Store session data
  async storeSession(session: SessionData): Promise<void> {
    try {
      if (this.isIndexedDBSupported()) {
        await this.storeInIndexedDB('sessions', session);
      } else {
        this.storeInLocalStorage('sessions', session);
      }
    } catch (error) {
      console.error('Failed to store session:', error);
    }
  }

  // Get traffic statistics
  async getTrafficStats(startDate?: Date, endDate?: Date): Promise<TrafficStats> {
    try {
      const start = startDate || new Date(Date.now() - 24 * 60 * 60 * 1000); // Last 24 hours
      const end = endDate || new Date();

      const requestLogs = await this.getRequestLogs(start, end);
      const interactions = await this.getUserInteractions(start, end);

      // Calculate statistics
      const totalRequests = requestLogs.length;
      const uniqueUsers = new Set(requestLogs.map(log => log.sessionId)).size;
      const averageResponseTime = requestLogs.reduce((sum, log) => sum + log.responseTime, 0) / totalRequests;
      const errorRate = requestLogs.filter(log => log.statusCode >= 400).length / totalRequests;

      // Top pages
      const pageViews = interactions.filter(i => i.eventType === 'page_view');
      const pageCounts = pageViews.reduce((acc, interaction) => {
        const page = interaction.pageUrl;
        acc[page] = (acc[page] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const topPages = Object.entries(pageCounts)
        .map(([page, views]) => ({ page, views }))
        .sort((a, b) => b.views - a.views)
        .slice(0, 10);

      // Top user agents
      const userAgentCounts = requestLogs.reduce((acc, log) => {
        const ua = log.userAgent;
        acc[ua] = (acc[ua] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const topUserAgents = Object.entries(userAgentCounts)
        .map(([userAgent, count]) => ({ userAgent, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

      // Hourly distribution
      const hourlyDistribution = Array.from({ length: 24 }, (_, hour) => {
        const hourStart = new Date(start);
        hourStart.setHours(hour, 0, 0, 0);
        const hourEnd = new Date(hourStart);
        hourEnd.setHours(hour + 1, 0, 0, 0);

        const requestsInHour = requestLogs.filter(log => {
          const logTime = new Date(log.timestamp);
          return logTime >= hourStart && logTime < hourEnd;
        }).length;

        return { hour, requests: requestsInHour };
      });

      // Daily stats
      const dailyStats = [];
      const currentDate = new Date(start);
      while (currentDate <= end) {
        const dayStart = new Date(currentDate);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(dayStart);
        dayEnd.setDate(dayEnd.getDate() + 1);

        const requestsInDay = requestLogs.filter(log => {
          const logTime = new Date(log.timestamp);
          return logTime >= dayStart && logTime < dayEnd;
        });

        const uniqueUsersInDay = new Set(requestsInDay.map(log => log.sessionId)).size;

        dailyStats.push({
          date: currentDate.toISOString().slice(0, 10),
          requests: requestsInDay.length,
          users: uniqueUsersInDay
        });

        currentDate.setDate(currentDate.getDate() + 1);
      }

      return {
        totalRequests,
        uniqueUsers,
        averageResponseTime: averageResponseTime || 0,
        errorRate: errorRate || 0,
        topPages,
        topUserAgents,
        hourlyDistribution,
        dailyStats
      };
    } catch (error) {
      console.error('Failed to get traffic stats:', error);
      return {
        totalRequests: 0,
        uniqueUsers: 0,
        averageResponseTime: 0,
        errorRate: 0,
        topPages: [],
        topUserAgents: [],
        hourlyDistribution: [],
        dailyStats: []
      };
    }
  }

  // Get request logs within date range
  private async getRequestLogs(startDate: Date, endDate: Date): Promise<RequestLog[]> {
    if (this.isIndexedDBSupported()) {
      return this.getFromIndexedDB('requestLogs', startDate, endDate);
    } else {
      return this.getFromLocalStorage('requestLogs', startDate, endDate);
    }
  }

  // Get user interactions within date range
  private async getUserInteractions(startDate: Date, endDate: Date): Promise<UserInteraction[]> {
    if (this.isIndexedDBSupported()) {
      return this.getFromIndexedDB('userInteractions', startDate, endDate);
    } else {
      return this.getFromLocalStorage('userInteractions', startDate, endDate);
    }
  }

  // IndexedDB operations
  private isIndexedDBSupported(): boolean {
    return typeof window !== 'undefined' && 'indexedDB' in window;
  }

  private async storeInIndexedDB(storeName: string, data: any): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName);
      request.onsuccess = () => {
        const db = request.result;
        const transaction = db.transaction([storeName], 'readwrite');
        const store = transaction.objectStore(storeName);
        const addRequest = store.add(data);
        
        addRequest.onsuccess = () => resolve();
        addRequest.onerror = () => reject(addRequest.error);
      };
      request.onerror = () => reject(request.error);
    });
  }

  private async getFromIndexedDB(storeName: string, startDate: Date, endDate: Date): Promise<any[]> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName);
      request.onsuccess = () => {
        const db = request.result;
        const transaction = db.transaction([storeName], 'readonly');
        const store = transaction.objectStore(storeName);
        const index = store.index('timestamp');
        const range = IDBKeyRange.bound(startDate.getTime(), endDate.getTime());
        const getAllRequest = index.getAll(range);
        
        getAllRequest.onsuccess = () => resolve(getAllRequest.result);
        getAllRequest.onerror = () => reject(getAllRequest.error);
      };
      request.onerror = () => reject(request.error);
    });
  }

  // LocalStorage fallback operations
  private storeInLocalStorage(key: string, data: any): void {
    const stored = JSON.parse(localStorage.getItem(key) || '[]');
    stored.push(data);
    
    // Limit storage size
    if (stored.length > this.config.maxItems) {
      stored.splice(0, stored.length - this.config.maxItems);
    }
    
    localStorage.setItem(key, JSON.stringify(stored));
  }

  private getFromLocalStorage(key: string, startDate: Date, endDate: Date): any[] {
    const stored = JSON.parse(localStorage.getItem(key) || '[]');
    return stored.filter((item: any) => {
      const timestamp = new Date(item.timestamp);
      return timestamp >= startDate && timestamp <= endDate;
    });
  }

  // Cleanup old data
  async cleanup(): Promise<void> {
    const cutoffDate = new Date(Date.now() - this.config.retentionDays * 24 * 60 * 60 * 1000);
    
    try {
      if (this.isIndexedDBSupported()) {
        await this.cleanupIndexedDB(cutoffDate);
      } else {
        this.cleanupLocalStorage(cutoffDate);
      }
    } catch (error) {
      console.error('Failed to cleanup old data:', error);
    }
  }

  private async cleanupIndexedDB(cutoffDate: Date): Promise<void> {
    const stores = ['requestLogs', 'userInteractions', 'performanceMetrics', 'sessions'];
    
    for (const storeName of stores) {
      const request = indexedDB.open(this.dbName);
      request.onsuccess = () => {
        const db = request.result;
        const transaction = db.transaction([storeName], 'readwrite');
        const store = transaction.objectStore(storeName);
        const index = store.index('timestamp');
        const range = IDBKeyRange.upperBound(cutoffDate.getTime());
        const deleteRequest = index.delete(range);
        
        deleteRequest.onsuccess = () => console.log(`Cleaned up old data from ${storeName}`);
      };
    }
  }

  private cleanupLocalStorage(cutoffDate: Date): void {
    const keys = ['requestLogs', 'userInteractions', 'performanceMetrics', 'sessions'];
    
    keys.forEach(key => {
      const stored = JSON.parse(localStorage.getItem(key) || '[]');
      const filtered = stored.filter((item: any) => {
        const timestamp = new Date(item.timestamp);
        return timestamp > cutoffDate;
      });
      localStorage.setItem(key, JSON.stringify(filtered));
    });
  }
}

export const dataStorage = new DataStorage();

// Cleanup old data on initialization
if (typeof window !== 'undefined') {
  dataStorage.cleanup();
}
