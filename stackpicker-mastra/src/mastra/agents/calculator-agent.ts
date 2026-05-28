import { Agent } from "@mastra/core/agent";
import { openrouter } from "@openrouter/ai-sdk-provider";

import { calculatorTool } from "../tools/calculator-tool";

export const calculatorAgent = new Agent({
  id: 'calculator-agent',
  name: "calculator-agent",

  instructions: `
    You are a calculator assistant.
    Always use the calculator tool for math operations.
  `,

model: openrouter("mistralai/codestral-2508"),

  tools: {
    calculator: calculatorTool,
  },
});