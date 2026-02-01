// This file is deprecated as we now use the local AI service
// See services/localAIService.ts for the new implementation

// We'll keep this function signature to maintain compatibility
export async function generateJSON<T>(params: any): Promise<T> {
  // Redirect to local AI service
  throw new Error("This function is deprecated. Use local AI service instead.");
}