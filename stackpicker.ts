import "dotenv/config";
import z from "zod";
import { readFileSync } from "fs";
// import { generateText, Output } from "ai";
import { streamText, tool, stepCountIs, hasToolCall } from "ai";
//import { mistral } from "@ai-sdk/mistral";
import { openrouter } from "@openrouter/ai-sdk-provider"
import { tavily } from "@tavily/core";

const model = openrouter("mistralai/codestral-2508")
const systemPrompt = readFileSync("./system_prompt.txt", "utf-8");

/* const { output } = await generateText({
    system: systemPrompt,
  model,
  output: Output.array({
    element: z.object({
      technology: z.string()
        .describe("The name of the technology"),
      description: z.string()
        .describe("Brief description: field, purpose"),
      openSource: z.boolean()
        .describe("Is it open source?"),
      companyBacked: z
        .string()
        .optional()
        .describe("Company backing the technology, if any"),
      useCases: z.array(z.string()),
    })
  }),
  messages: [
    {
      role: "user",
      content: [
        {
          type: "text",
          text: "Describe the Next.js framework.",
          // text: "J'ai mangé une glace aujourd'hui.", // exemple qui déclenche une erreur
        },
      ],
    },
  ],
});
*/
const tvly = tavily({ apiKey: process.env.TAVILY_API_KEY });

const result = streamText({
    model: openrouter("mistralai/codestral-2508"),
   /* tools: {
      weather: tool({
        description: 'Get the weather in a location',
        inputSchema: z.object({
          location: z.string().describe('The location to get the weather for'),
        }),
        execute: async ({ location }) => ({
          location,
          temperature: 72 + Math.floor(Math.random() * 21) - 10,
        }),
      }),
    }, */
    prompt: 'What is the weather in San Francisco?',
    tools: {
        tavilySearch: tool({
          description: "Search information on the internet",
    
          inputSchema: z.object({
            query: z.string().describe("Search query"),
          }),
    
          execute: async ({ query }) => {
            const response = await tvly.search(query);
    
            return {
              results: response.results,
            };
          },
        }),
      },

    // stopWhen: stepCountIs(5),
    // 🔥 test 2
    stopWhen: hasToolCall("tavilySearch"),

    // 🔥 test 3
    toolChoice: "required",
});
    // 🔥 Affiche le stream en temps réel
    for await (const chunk of result.fullStream) {
        console.log(chunk);
  }
  /* 👉 permet de voir :
  les tokens générés
  les tool calls
  les étapes intermédiaires
  la réponse finale
  */
console.log(await result.text);
