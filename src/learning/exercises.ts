// TypeScript Learning Exercises
// Try to fix these TypeScript errors and understand why they happen

// Exercise 1: Fix the type errors
interface User {
  name: string;
  age: number;
  email: string;
}

// TODO: Fix these type errors
const user: User = {
  name: "John",
  age: "25", // ❌ Error: should be number
  email: "john@example.com"
};

// Exercise 2: Create a function with proper types
// TODO: Add type annotations to this function
function calculateTotal(items) {
  return items.reduce((sum, item) => sum + item.price, 0);
}

// Exercise 3: Fix the array types
// TODO: Fix the type errors
const numbers: string[] = [1, 2, 3, 4, 5]; // ❌ Error: numbers in string array
const names: number[] = ["Alice", "Bob", "Charlie"]; // ❌ Error: strings in number array

// Exercise 4: Create a proper interface
// TODO: Create an interface for a GitHub contribution
interface GitHubContribution {
  // Add properties here
}

// Exercise 5: Union types
// TODO: Create a type that can be either string or number
type StringOrNumber = string | number;

// Exercise 6: Optional properties
// TODO: Make some properties optional
interface Product {
  id: number;
  name: string;
  price: number;
  description?: string; // This is optional
  // Add more optional properties
}

// Exercise 7: Function overloading
// TODO: Create a function that can take either string or number
function processValue(value: string | number): string {
  if (typeof value === "string") {
    return value.toUpperCase();
  } else {
    return value.toString();
  }
}

// Exercise 8: Generic types
// TODO: Create a generic function that works with any type
function getFirstItem<T>(items: T[]): T | undefined {
  return items[0];
}

// Usage examples:
const firstString = getFirstItem(["hello", "world"]); // Type: string | undefined
const firstNumber = getFirstItem([1, 2, 3]); // Type: number | undefined

// Exercise 9: Type guards
// TODO: Create a type guard function
function isString(value: unknown): value is string {
  return typeof value === "string";
}

// Exercise 10: Utility types
// TODO: Use Pick to create a type with only name and email
interface FullUser {
  id: number;
  name: string;
  email: string;
  password: string;
  createdAt: Date;
}

type PublicUser = Pick<FullUser, "name" | "email">;

