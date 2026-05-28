import { MCPClient } from '@mastra/mcp';

export const filesystemClient = new MCPClient({
  servers: {
    filesystem: {
      command: 'npx',
      args: [
        '-y',
        '@modelcontextprotocol/server-filesystem',
        process.cwd(),
      ],
    },
  },
});