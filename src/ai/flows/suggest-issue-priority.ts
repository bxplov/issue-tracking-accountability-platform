'use server';

/**
 * @fileOverview An AI agent that suggests issue priority based on the issue description.
 *
 * - suggestIssuePriority - A function that suggests the issue priority.
 * - SuggestIssuePriorityInput - The input type for the suggestIssuePriority function.
 * - SuggestIssuePriorityOutput - The return type for the suggestIssuePriority function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {getPriorityResolutionMapping} from '@/services/priority-resolution-mapping';

const SuggestIssuePriorityInputSchema = z.object({
  description: z.string().describe('The description of the issue.'),
});
export type SuggestIssuePriorityInput = z.infer<typeof SuggestIssuePriorityInputSchema>;

const SuggestIssuePriorityOutputSchema = z.object({
  suggestedPriority: z
    .string()
    .describe(
      'The suggested priority for the issue, based on the issue description. Can be High, Medium, or Low.'
    ),
});
export type SuggestIssuePriorityOutput = z.infer<typeof SuggestIssuePriorityOutputSchema>;

export async function suggestIssuePriority(
  input: SuggestIssuePriorityInput
): Promise<SuggestIssuePriorityOutput> {
  return suggestIssuePriorityFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestIssuePriorityPrompt',
  input: {schema: SuggestIssuePriorityInputSchema},
  output: {schema: SuggestIssuePriorityOutputSchema},
  prompt: `You are an AI assistant helping to prioritize issues based on their description.

  Given the issue description below, suggest a priority for the issue. The priority can be High, Medium, or Low.

  Issue Description: {{{description}}}

  Consider the following mapping of issue descriptions to typical resolution times when determining the priority:

  {{{priorityResolutionMapping}}}

  Based on the description, what is the most appropriate priority (High, Medium, or Low)?`,
});

const suggestIssuePriorityFlow = ai.defineFlow(
  {
    name: 'suggestIssuePriorityFlow',
    inputSchema: SuggestIssuePriorityInputSchema,
    outputSchema: SuggestIssuePriorityOutputSchema,
  },
  async input => {
    const priorityResolutionMapping = await getPriorityResolutionMapping();
    const {output} = await prompt({...input, priorityResolutionMapping});
    return output!;
  }
);
