import { createTool } from '@mastra/core/tools';
import { z } from 'zod';

export const wikipediaChecker = createTool({
  id: 'wikipedia-checker',
  description: 'Check if a technology exists on Wikipedia and return structured metadata.',
  
  requireApproval: true,

  inputSchema: z.object({
    technology: z
      .string()
      .max(100)
      .describe('The technology or framework to search for on Wikipedia.'),
  }),

  outputSchema: z.object({
    exists: z.boolean(),
    url: z.string().optional(),
    title: z.string().optional(),
  }),
  execute: async ({ technology }, context) => {
    console.log("Request context:", context.requestContext);
  
    const isPaidUser = (context as any).requestContext?.paidUser ?? false;
  
    const url = `https://en.wikipedia.org/wiki/${technology}`;
    const response = await fetch(url);
  
    if (!response.ok) {
      return {
        exists: false,
        paidAccess: isPaidUser,
      };
    }
  
    return {
      exists: true,
      url,
      title: technology,
      paidAccess: isPaidUser,
    };
  },
});