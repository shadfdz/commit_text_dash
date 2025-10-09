// TypeScript Learning Demo
// This file shows TypeScript concepts using our project

// 1. INTERFACES - Define the shape of objects
interface ContributionData {
  dates: string[];
  grid: number[][];
  startDate: string;
}

// 2. TYPE ANNOTATIONS - Tell TypeScript what type a variable is
const message: string = "HELLO";
const startDate: string = "2025-01-05";
const pixels: number[][] = []; // 2D array of numbers

// 3. FUNCTION SIGNATURES - Define what a function takes and returns
function messageToDates(message: string, startDate: string): ContributionData {
  // Function body here...
  return {
    dates: [],
    grid: [],
    startDate: ""
  };
}

// 4. ARRAY TYPES - Different ways to define arrays
const dates: string[] = ["2025-01-05", "2025-01-06"];
const grid: number[][] = [[1, 0, 1], [0, 1, 0]];
const mixed: (string | number)[] = ["hello", 42, "world"]; // Union type

// 5. OPTIONAL PROPERTIES - Properties that might not exist
interface User {
  name: string;
  email: string;
  age?: number; // Optional - might be undefined
}

// 6. GENERIC TYPES - Reusable type definitions
interface ApiResponse<T> {
  data: T;
  status: number;
  message: string;
}

// Usage:
const userResponse: ApiResponse<User> = {
  data: { name: "John", email: "john@example.com" },
  status: 200,
  message: "Success"
};

// 7. TYPE ALIASES - Create custom types
type Status = "loading" | "success" | "error";
type ButtonSize = "small" | "medium" | "large";

// 8. ENUMS - Named constants
enum DayOfWeek {
  Sunday = 0,
  Monday = 1,
  Tuesday = 2,
  Wednesday = 3,
  Thursday = 4,
  Friday = 5,
  Saturday = 6
}

// 9. TYPE GUARDS - Check types at runtime
function isString(value: unknown): value is string {
  return typeof value === "string";
}

// 10. UTILITY TYPES - Built-in TypeScript helpers
interface FullUser {
  id: number;
  name: string;
  email: string;
  password: string;
  createdAt: Date;
}

// Pick only certain properties
type PublicUser = Pick<FullUser, "id" | "name" | "email">;

// Omit certain properties
type CreateUser = Omit<FullUser, "id" | "createdAt">;

// Make all properties optional
type PartialUser = Partial<FullUser>;

// Make all properties required
type RequiredUser = Required<PartialUser>;

