#!/usr/bin/env node

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';

// 简单的GitMCP包装器，提供基本的文档搜索功能
const server = new McpServer({
  name: 'git-mcp',
  version: '1.0.0',
});

// 添加一个工具来获取GitHub仓库信息
server.tool(
  'get_repo_info',
  'Get information about a GitHub repository',
  {
    owner: z.string().describe('Repository owner'),
    repo: z.string().describe('Repository name'),
  },
  async ({ owner, repo }) => {
    try {
      const response = await fetch(`https://api.github.com/repos/${owner}/${repo}`);
      if (!response.ok) {
        throw new Error(`GitHub API error: ${response.status}`);
      }
      const data = await response.json();
      
      return {
        content: [
          {
            type: 'text',
            text: `Repository: ${data.full_name}\nDescription: ${data.description}\nStars: ${data.stargazers_count}\nLanguage: ${data.language}\nURL: ${data.html_url}`
          }
        ]
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error fetching repository info: ${error.message}`
          }
        ]
      };
    }
  }
);

// 添加一个工具来搜索GitHub文档
server.tool(
  'search_github_docs',
  'Search GitHub repository documentation',
  {
    owner: z.string().describe('Repository owner'),
    repo: z.string().describe('Repository name'),
    query: z.string().describe('Search query'),
  },
  async ({ owner, repo, query }) => {
    try {
      // 使用GitHub搜索API
      const response = await fetch(
        `https://api.github.com/search/code?q=${encodeURIComponent(query)}+repo:${owner}/${repo}+extension:md`
      );
      
      if (!response.ok) {
        throw new Error(`GitHub API error: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.items && data.items.length > 0) {
        const results = data.items.slice(0, 5).map((item, index) => 
          `${index + 1}. ${item.name} - ${item.path}`
        ).join('\n');
        
        return {
          content: [
            {
              type: 'text',
              text: `Found ${data.total_count} results for "${query}":\n\n${results}`
            }
          ]
        };
      } else {
        return {
          content: [
            {
              type: 'text',
              text: `No results found for "${query}" in ${owner}/${repo}`
            }
          ]
        };
      }
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error searching documentation: ${error.message}`
          }
        ]
      };
    }
  }
);

// 启动服务器
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('GitMCP server started on stdio');
}

main().catch((error) => {
  console.error('Fatal error in main():', error);
  process.exit(1);
});