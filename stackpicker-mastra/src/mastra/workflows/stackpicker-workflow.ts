import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';

import "dotenv/config";
import { mistral } from "@ai-sdk/mistral";
import { generateText } from "ai";

const inputSchema = z.object({
  question: z.string(),
});
 
const outputSchema = z.object({
  answer: z.string(),
});

const generateAnswer = createStep({
  id: "generate-answer",
  inputSchema,
  outputSchema,

  execute: async ({ inputData }) => {
    const model = mistral("codestral-latest");

    const prompt = `Answer the user's question:
<question>${inputData.question}</question>`;

    const result = await generateText({
      model,
      prompt,
    });

    return {
      answer: result.text,
    };
  },
});

export const stackpickerWorkflow = createWorkflow({
  id: "stackpicker-workflow",
  inputSchema,
  outputSchema,
})
  .then(generateAnswer)
  .commit();