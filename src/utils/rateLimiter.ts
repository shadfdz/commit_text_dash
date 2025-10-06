// Simple client-side rate limiting to prevent spam
class RateLimiter {
  private attempts: Map<string, number[]> = new Map();
  private maxAttempts: number;
  private timeWindow: number; // in milliseconds

  constructor(maxAttempts: number = 5, timeWindow: number = 60000) { // 5 attempts per minute
    this.maxAttempts = maxAttempts;
    this.timeWindow = timeWindow;
  }

  isAllowed(key: string): boolean {
    const now = Date.now();
    const attempts = this.attempts.get(key) || [];
    
    // Remove old attempts outside the time window
    const recentAttempts = attempts.filter(time => now - time < this.timeWindow);
    
    if (recentAttempts.length >= this.maxAttempts) {
      return false;
    }
    
    // Add current attempt
    recentAttempts.push(now);
    this.attempts.set(key, recentAttempts);
    
    return true;
  }

  getRemainingTime(key: string): number {
    const attempts = this.attempts.get(key) || [];
    if (attempts.length === 0) return 0;
    
    const oldestAttempt = Math.min(...attempts);
    const timeElapsed = Date.now() - oldestAttempt;
    return Math.max(0, this.timeWindow - timeElapsed);
  }
}

export const rateLimiter = new RateLimiter(5, 60000); // 5 attempts per minute
