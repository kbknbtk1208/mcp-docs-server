#!/usr/bin/env node

import { McpServer, ResourceTemplate } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import * as fs from 'fs/promises';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// documents ディレクトリのパス
const DOCS_DIR = path.join(__dirname, 'documents');

/**
 * 指定されたドキュメントファイルの内容を読み取る
 */
async function readDocument(filePath: string): Promise<string> {
  const fullPath = path.join(DOCS_DIR, filePath);

  // パストラバーサル攻撃を防ぐ
  const normalizedPath = path.normalize(fullPath);
  if (!normalizedPath.startsWith(DOCS_DIR)) {
    throw new Error('Invalid file path');
  }

  try {
    const content = await fs.readFile(normalizedPath, 'utf-8');
    return content;
  } catch (error) {
    throw new Error(`Failed to read document: ${filePath}`);
  }
}

/**
 * documents ディレクトリ配下のすべての .md ファイルを再帰的に取得
 */
async function listDocuments(dir: string = DOCS_DIR, baseDir: string = DOCS_DIR): Promise<string[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      const subFiles = await listDocuments(fullPath, baseDir);
      files.push(...subFiles);
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      const relativePath = path.relative(baseDir, fullPath);
      // Windows環境でのパス区切り文字を統一（バックスラッシュをスラッシュに変換）
      files.push(relativePath.replace(/\\/g, '/'));
    }
  }

  return files;
}

/**
 * MCP サーバーの起動
 */
async function main() {
  const server = new McpServer({
    name: 'xd-system-docs',
    version: '0.1.0',
  });

  // index.md を静的リソースとして登録
  server.registerResource(
    'index',
    'docs://index.md',
    {
      title: 'XD System Documentation Index',
      description: 'Main index of XD System documentation',
      mimeType: 'text/markdown',
    },
    async (uri) => {
      const content = await readDocument('index.md');
      return {
        contents: [
          {
            uri: uri.href,
            text: content,
          },
        ],
      };
    }
  );

  // 動的ドキュメントリソースの登録
  server.registerResource(
    'document',
    new ResourceTemplate('docs://{path}', { list: undefined }),
    {
      title: 'XD System Document',
      description: 'Access any XD System documentation file',
      mimeType: 'text/markdown',
    },
    async (uri, { path }) => {
      const content = await readDocument(path as string);
      return {
        contents: [
          {
            uri: uri.href,
            text: content,
          },
        ],
      };
    }
  );

  // ドキュメント取得ツールの登録
  server.registerTool(
    'get_document',
    {
      title: 'Get Document',
      description: 'XD System のドキュメントを取得します。利用可能なドキュメントのリストは resources から確認できます。',
      inputSchema: {
        path: z
          .string()
          .describe('ドキュメントのパス（例: "index.md", "coding-rules/react.md"）'),
      },
    },
    async ({ path }) => {
      try {
        const content = await readDocument(path);
        return {
          content: [
            {
              type: 'text',
              text: content,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to get document: ${path}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // ドキュメント一覧取得ツールの登録
  server.registerTool(
    'list_documents',
    {
      title: 'List Documents',
      description: 'XD System の利用可能なドキュメント一覧を取得します。',
      inputSchema: {},
    },
    async () => {
      try {
        const documents = await listDocuments();
        return {
          content: [
            {
              type: 'text',
              text: `利用可能なドキュメント:\n${documents.map((doc) => `- ${doc}`).join('\n')}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: 'Failed to list documents',
            },
          ],
          isError: true,
        };
      }
    }
  );

  // サーバーの起動
  const transport = new StdioServerTransport();
  await server.connect(transport);

  console.error('XD System Docs MCP Server running on stdio');
}

main().catch((error) => {
  console.error('Server error:', error);
  process.exit(1);
});
