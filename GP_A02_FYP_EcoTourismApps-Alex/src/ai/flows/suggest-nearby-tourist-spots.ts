'use server';
/**
 * @fileOverview Suggests nearby tourist spots based on current location, foot traffic, and weather conditions.
 *
 * - suggestNearbyTouristSpots - A function that suggests tourist spots.
 * - SuggestNearbyTouristSpotsInput - The input type for the suggestNearbyTouristSpots function.
 * - SuggestNearbyTouristSpotsOutput - The return type for the suggestNearbyTouristSpots function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { getTouristSpots } from '@/lib/data';
import { getTrafficData } from '@/lib/traffic-service';

const SuggestNearbyTouristSpotsInputSchema = z.object({
  latitude: z.number().describe('The latitude of the user.'),
  longitude: z.number().describe('The longitude of the user.'),
  weatherConditions: z.string().describe('Current weather conditions.'),
});
export type SuggestNearbyTouristSpotsInput = z.infer<
  typeof SuggestNearbyTouristSpotsInputSchema
>;

const SuggestNearbyTouristSpotsOutputSchema = z.object({
  suggestions: z
    .array(
      z.object({
        name: z.string().describe('The name of the tourist spot.'),
        reason: z
          .string()
          .describe('A brief reason why this spot is recommended.'),
      })
    )
    .describe('A list of suggested nearby tourist spots with reasons.'),
});
export type SuggestNearbyTouristSpotsOutput = z.infer<
  typeof SuggestNearbyTouristSpotsOutputSchema
>;

export async function suggestNearbyTouristSpots(
  input: SuggestNearbyTouristSpotsInput
): Promise<SuggestNearbyTouristSpotsOutput> {
  return suggestNearbyTouristSpotsFlow(input);
}

const getTrafficDataTool = ai.defineTool(
  {
    name: 'getTrafficData',
    description:
      'Get real-time traffic data from government traffic detectors.',
    outputSchema: z.any(),
  },
  async () => {
    return await getTrafficData();
  }
);

const prompt = ai.definePrompt({
  name: 'suggestNearbyTouristSpotsPrompt',
  input: {schema: SuggestNearbyTouristSpotsInputSchema},
  output: {schema: SuggestNearbyTouristSpotsOutputSchema},
  tools: [getTrafficDataTool],
  prompt: `You are a helpful AI assistant that suggests nearby tourist spots in Hong Kong.
  
  Your goal is to provide 3 personalized recommendations based on the user's location and the current weather.
  
  Follow these steps:
  1. Consider the user's location (Latitude: {{{latitude}}}, Longitude: {{{longitude}}}) and the weather ({{weatherConditions}}).
  2. Use the 'getTrafficData' tool to get the latest traffic data for Hong Kong. This data contains speed and volume from various vehicle detectors.
  3. Analyze the traffic data to infer which areas are likely to be crowded with people. High traffic volume and low speeds near a tourist spot suggest it might be crowded.
  4. Based on location, weather, AND your inferred crowd levels, select the top 3 spots. Prefer spots with lower foot traffic.
  5. For each suggestion, provide a brief, compelling reason why it's a good choice right now, mentioning the low traffic or suitability for the weather.`,
});

const suggestNearbyTouristSpotsFlow = ai.defineFlow(
  {
    name: 'suggestNearbyTouristSpotsFlow',
    inputSchema: SuggestNearbyTouristSpotsInputSchema,
    outputSchema: SuggestNearbyTouristSpotsOutputSchema,
  },
  async input => {
    const touristSpots = await getTouristSpots();
    
    const {output} = await prompt(input);

    if (!output) {
      throw new Error('Unable to get AI suggestions.');
    }

    // Ensure the AI doesn't suggest a location that doesn't exist in our data
    const validSuggestions = output.suggestions.filter(suggestion =>
      touristSpots.some(spot => spot.name === suggestion.name)
    );

    return { suggestions: validSuggestions };
  }
);
