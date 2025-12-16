#!/usr/bin/env node

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// 简单的CLI包装器，使用wrangler dev启动本地开发服务器
const args = process.argv.slice(2);

if (args.includes('--help') || args.includes('-h')) {
  console.log(`
GitMCP - GitHub Documentation MCP Server

Usage:
  git-mcp [options]

Options:
  --help, -h     Show this help message
  --version, -v  Show version
  --dev          Start development server
  --port <port>  Specify port (default: 5173)

Examples:
  git-mcp --dev
  git-mcp --dev --port 8080
`);
  process.exit(0);
}

if (args.includes('--version') || args.includes('-v')) {
  try {
    const pkg = JSON.parse(require('fs').readFileSync(join(__dirname, '../package.json'), 'utf8'));
    console.log(pkg.version);
  } catch (e) {
    console.log('1.0.0');
  }
  process.exit(0);
}

// 默认启动开发服务器
const port = args.includes('--port') ? args[args.indexOf('--port') + 1] : '5173';
const isDev = args.includes('--dev');

console.log('Starting GitMCP server...');
console.log(`Port: ${port}`);
console.log('Press Ctrl+C to stop');

const wranglerArgs = ['dev', '--port', port];
if (!isDev) {
  wranglerArgs.push('--minify');
}

const wrangler = spawn('npx', ['wrangler', ...wranglerArgs], {
  stdio: 'inherit',
  cwd: join(__dirname, '..'),
  shell: true
});

wrangler.on('error', (error) => {
  console.error('Failed to start wrangler:', error);
  process.exit(1);
});

wrangler.on('exit', (code) => {
  process.exit(code);
});