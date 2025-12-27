/**
 * @fileOverview Provides a mapping of issue descriptions to typical resolution times.
 * This is used to enrich the prompt for the AI agent that suggests issue priority.
 */

"use server";

/**
 * Fetches the priority resolution mapping.
 * In a real-world application, this data could be dynamically generated from
 * historical data in Firestore, a configuration file, or an external service.
 * For this example, we're providing a static, representative string.
 *
 * @returns A promise that resolves to a string containing the mapping.
 */
export async function getPriorityResolutionMapping(): Promise<string> {
  return `
- Critical infrastructure failures (e.g., power outage, water main break): High Priority (Resolution: 1-4 hours)
- Major IT system outage (e.g., email server down, network failure): High Priority (Resolution: 2-8 hours)
- Safety hazards (e.g., broken handrail, slippery floor): High Priority (Resolution: 4-12 hours)
- Minor IT issues (e.g., printer offline, software bug): Medium Priority (Resolution: 1-2 business days)
- Building maintenance requests (e.g., broken light, temperature issue): Medium Priority (Resolution: 2-3 business days)
- General inquiries or requests for information: Low Priority (Resolution: 3-5 business days)
- Cosmetic issues (e.g., scuffed paint, messy area): Low Priority (Resolution: 5-7 business days)
  `;
}
