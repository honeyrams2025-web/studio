'use server';
/**
 * @fileOverview An AI tool that suggests educational snippets about menopause to help mothers explain their experiences to their daughters.
 *
 * - generateMenopauseContextSnippet - A function that generates context snippets about menopause.
 * - GenerateMenopauseContextSnippetInput - The input type for the generateMenopauseContextSnippet function.
 * - GenerateMenopauseContextSnippetOutput - The return type for the generateMenopauseContextSnippet function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateMenopauseContextSnippetInputSchema = z.object({
  experience: z.string().describe('The mother\'s current experience related to menopause.'),
});
export type GenerateMenopauseContextSnippetInput = z.infer<typeof GenerateMenopauseContextSnippetInputSchema>;

const GenerateMenopauseContextSnippetOutputSchema = z.object({
  snippet: z.string().describe('An educational snippet about menopause related to the mother\'s experience.'),
});
export type GenerateMenopauseContextSnippetOutput = z.infer<typeof GenerateMenopauseContextSnippetOutputSchema>;

export async function generateMenopauseContextSnippet(input: GenerateMenopauseContextSnippetInput): Promise<GenerateMenopauseContextSnippetOutput> {
  return generateMenopauseContextSnippetFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateMenopauseContextSnippetPrompt',
  input: {schema: GenerateMenopauseContextSnippetInputSchema},
  output: {schema: GenerateMenopauseContextSnippetOutputSchema},
  prompt: `You are an expert in menopause and women\'s health. Your goal is to help a mother explain her experiences to her daughter in a simple and understandable way.\n\nGiven the mother\'s current experience, suggest an educational snippet that provides context about menopause.\n\nExperience: {{{experience}}}`,
});

const generateMenopauseContextSnippetFlow = ai.defineFlow(
  {
    name: 'generateMenopauseContextSnippetFlow',
    inputSchema: GenerateMenopauseContextSnippetInputSchema,
    outputSchema: GenerateMenopauseContextSnippetOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
