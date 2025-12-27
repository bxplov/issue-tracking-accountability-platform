'use server';

/**
 * @fileOverview An AI agent that suggests priority updates for newly reported issues based on an analysis of the issue description and historical resolution data.
 *
 * - prioritizeIssue - A function that suggests the issue priority.
 * - PrioritizeIssueInput - The input type for the prioritizeIssue function.
 * - PrioritizeIssueOutput - The return type for the prioritizeIssue function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {getPriorityResolutionMapping} from '@/services/priority-resolution-mapping';

const PrioritizeIssueInputSchema = z.object({
  description: z.string().describe('The description of the issue.'),
  currentPriority: z.string().describe('The current priority of the issue.'),
});
export type PrioritizeIssueInput = z.infer<typeof PrioritizeIssueInputSchema>;

const PrioritizeIssueOutputSchema = z.object({
  suggestedPriority: z
    .string()
    .describe(
      'The suggested priority for the issue, based on the issue description and historical resolution data. Can be High, Medium, or Low.'
    ),
  reason: z.string().describe('The reasoning behind the suggested priority.'),
});
export type PrioritizeIssueOutput = z.infer<typeof PrioritizeIssueOutputSchema>;

export async function prioritizeIssue(
  input: PrioritizeIssueInput
): Promise<PrioritizeIssueOutput> {
  return prioritizeIssueFlow(input);
}

const prompt = ai.definePrompt({
  name: 'prioritizeIssuePrompt',
  input: {schema: PrioritizeIssueInputSchema},
  output: {schema: PrioritizeIssueOutputSchema},
  prompt: `You are an AI assistant helping to prioritize issues based on their description and historical resolution data.

  Given the issue description below, suggest a priority for the issue. The priority can be High, Medium, or Low.

  Issue Description: {{{description}}}

  Current Priority: {{{currentPriority}}}

  Consider the following mapping of issue descriptions to typical resolution times when determining the priority:

  {{{priorityResolutionMapping}}}

  Based on the description and the historical resolution data, what is the most appropriate priority (High, Medium, or Low)? Also, provide a brief reason for your suggestion.
  Respond in JSON format.
  `,
});

const prioritizeIssueFlow = ai.defineFlow(
  {
    name: 'prioritizeIssueFlow',
    inputSchema: PrioritizeIssueInputSchema,
    outputSchema: PrioritizeIssueOutputSchema,
  },
  async input => {
    const priorityResolutionMapping = await getPriorityResolutionMapping();
    const {output} = await prompt({...input, priorityResolutionMapping});
    return output!;
  }
);
