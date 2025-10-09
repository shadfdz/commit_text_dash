// Analytics configuration and settings
export interface AnalyticsConfig {
  enabled: boolean;
  debug: boolean;
  sampleRate: number;
  maxQueueSize: number;
  retentionDays: number;
  compressionEnabled: boolean;
  offlineSupport: boolean;
  privacyMode: boolean;
}

export interface PerformanceConfig {
  trackCoreWebVitals: boolean;
  trackNavigationTiming: boolean;
  trackResourceTiming: boolean;
  trackMemoryUsage: boolean;
  trackCustomMarks: boolean;
  trackUserInteractions: boolean;
  trackErrors: boolean;
}

export const defaultAnalyticsConfig: AnalyticsConfig = {
  enabled: true,
  debug: false,
  sampleRate: 1.0, // 100% sampling rate
  maxQueueSize: 10000,
  retentionDays: 30,
  compressionEnabled: true,
  offlineSupport: true,
  privacyMode: false
};

export const defaultPerformanceConfig: PerformanceConfig = {
  trackCoreWebVitals: true,
  trackNavigationTiming: true,
  trackResourceTiming: true,
  trackMemoryUsage: true,
  trackCustomMarks: true,
  trackUserInteractions: true,
  trackErrors: true
};

// Environment-based configuration
export const getAnalyticsConfig = (): AnalyticsConfig => {
  const isDevelopment = process.env.NODE_ENV === 'development';
  const isProduction = process.env.NODE_ENV === 'production';
  
  return {
    ...defaultAnalyticsConfig,
    debug: isDevelopment,
    sampleRate: isProduction ? 0.1 : 1.0, // 10% sampling in production
    privacyMode: localStorage.getItem('analytics_privacy_mode') === 'true'
  };
};

export const getPerformanceConfig = (): PerformanceConfig => {
  const isDevelopment = process.env.NODE_ENV === 'development';
  
  return {
    ...defaultPerformanceConfig,
    trackMemoryUsage: isDevelopment, // Only track memory in development
    trackCustomMarks: isDevelopment
  };
};

// Configuration management
export class ConfigManager {
  private static instance: ConfigManager;
  private config: AnalyticsConfig;
  private performanceConfig: PerformanceConfig;

  private constructor() {
    this.config = getAnalyticsConfig();
    this.performanceConfig = getPerformanceConfig();
  }

  public static getInstance(): ConfigManager {
    if (!ConfigManager.instance) {
      ConfigManager.instance = new ConfigManager();
    }
    return ConfigManager.instance;
  }

  public getConfig(): AnalyticsConfig {
    return { ...this.config };
  }

  public getPerformanceConfig(): PerformanceConfig {
    return { ...this.performanceConfig };
  }

  public updateConfig(updates: Partial<AnalyticsConfig>): void {
    this.config = { ...this.config, ...updates };
    this.saveConfig();
  }

  public updatePerformanceConfig(updates: Partial<PerformanceConfig>): void {
    this.performanceConfig = { ...this.performanceConfig, ...updates };
    this.saveConfig();
  }

  public resetToDefaults(): void {
    this.config = { ...defaultAnalyticsConfig };
    this.performanceConfig = { ...defaultPerformanceConfig };
    this.saveConfig();
  }

  private saveConfig(): void {
    localStorage.setItem('analytics_config', JSON.stringify(this.config));
    localStorage.setItem('performance_config', JSON.stringify(this.performanceConfig));
  }

  public loadConfig(): void {
    const savedConfig = localStorage.getItem('analytics_config');
    const savedPerformanceConfig = localStorage.getItem('performance_config');
    
    if (savedConfig) {
      this.config = { ...defaultAnalyticsConfig, ...JSON.parse(savedConfig) };
    }
    
    if (savedPerformanceConfig) {
      this.performanceConfig = { ...defaultPerformanceConfig, ...JSON.parse(savedPerformanceConfig) };
    }
  }
}

export const configManager = ConfigManager.getInstance();
