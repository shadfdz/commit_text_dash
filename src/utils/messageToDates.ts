import { fontMap } from "./fontMap";

export interface ContributionData {
  dates: string[];
  grid: number[][];
  startDate: string;
}

export function messageToDates(message: string, startDate: string): ContributionData {
  const start = new Date(startDate);
  const pixels: number[][] = [];

  // Initialize 7 rows (days of the week)
  for (let i = 0; i < 7; i++) {
    pixels[i] = [];
  }

  // Build pixel rows for each character in the message
  message.toUpperCase().split("").forEach((char, charIndex) => {
    const glyph = fontMap[char] || fontMap[" "];
    
    // Add each row of the character to the corresponding pixel row
    glyph.forEach((row, rowIndex) => {
      pixels[rowIndex].push(...row);
      
      // Add spacing between characters (except for the last character)
      if (charIndex < message.length - 1) {
        pixels[rowIndex].push(0);
      }
    });
  });

  // Calculate dates for each filled pixel
  const dates: string[] = [];
  const grid: number[][] = [];

  for (let row = 0; row < pixels.length; row++) {
    grid[row] = [];
    for (let col = 0; col < pixels[row].length; col++) {
      grid[row][col] = pixels[row][col];
      
      if (pixels[row][col] === 1) {
        const targetDate = new Date(start);
        // GitHub contribution grid: each column is a week, each row is a day of the week
        // Start from Sunday (row 0) and go through Saturday (row 6)
        targetDate.setDate(targetDate.getDate() + col * 7 + row);
        dates.push(targetDate.toISOString().slice(0, 10));
      }
    }
  }

  return {
    dates: dates.sort(), // Sort dates chronologically
    grid,
    startDate
  };
}

export function getNextSunday(): string {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const daysUntilSunday = dayOfWeek === 0 ? 7 : 7 - dayOfWeek;
  
  const nextSunday = new Date(today);
  nextSunday.setDate(today.getDate() + daysUntilSunday);
  
  return nextSunday.toISOString().slice(0, 10);
}
