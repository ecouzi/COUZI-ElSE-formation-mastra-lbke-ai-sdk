import { Agent } from '@mastra/core/agent';
import { Memory } from '@mastra/memory';
import { wikipediaChecker } from '../tools/stackpicker-tool';
import { filesystemClient } from '../mcp/filesystem-client';
import { githubAnalyzer } from '../tools/github-tool';

const memory = new Memory({
  options: {
    workingMemory: {
      enabled: true,
      scope: 'resource',
      template: `
      # User Profile
      - Name:
      - Location:
      - Interests:
      - Preferences:
      - Long-term Goals:
      `,
    },
  },
});

export const stackPickerAgent = new Agent({
  id: 'stackpicker-agent',
  name: 'StackPicker Agent',

  instructions: `
You are StackPicker, an expert in selecting technological stacks.

RULES:
- Use wikipediaChecker when a technology is mentioned
- Explain your reasoning clearly
- Stay in software engineering domain

Always maintain and update user profile in working memory.
`,

  model: 'openrouter/openai/gpt-4o-mini',

  tools: async () => {
    const mcpTools = await filesystemClient.listTools();
  
    return {
      wikipediaChecker,
      githubAnalyzer,
      ...mcpTools,
    };
  },

  memory,
});