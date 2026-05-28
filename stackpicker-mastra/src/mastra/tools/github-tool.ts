import { createTool } from '@mastra/core/tools';
import { Octokit } from '@octokit/rest';

const octokit = new Octokit({
  auth: process.env.GITHUB_PAT,
});

export const githubAnalyzer = createTool({
  id: 'githubAnalyzer',

  description: 'Analyze a GitHub repo and extract its package.json',

  inputSchema: {
    type: 'object',
    properties: {
      repo: { type: 'string' },
    },
    required: ['repo'],
  },

  execute: async (inputData, _context) => {
    const { repo } = inputData as { repo: string };

    const [owner, repoName] = repo.split('/');

    const { data } = await octokit.repos.getContent({
      owner,
      repo: repoName,
      path: 'package.json',
    });

    const content = Buffer.from(
      (data as any).content,
      'base64'
    ).toString('utf-8');

    return JSON.parse(content);
  },
});