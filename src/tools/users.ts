/**
 * User and API Key Tools
 *
 * MCP tools for EasyPost user and API key management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { EasyPostClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerUserTools(server: McpServer, client: EasyPostClient): void {
  // Get User
  server.tool(
    'easypost_get_user',
    `Retrieve user account information.

Without an ID, returns the authenticated user's information.`,
    {
      userId: z.string().optional().describe('User ID (omit for authenticated user)'),
    },
    async ({ userId }) => {
      try {
        const user = await client.getUser(userId);
        return formatResponse(user);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Update User
  server.tool(
    'easypost_update_user',
    `Update user account settings.`,
    {
      userId: z.string().describe('User ID'),
      name: z.string().optional().describe('User name'),
      phone_number: z.string().optional().describe('Phone number'),
      recharge_amount: z.string().optional().describe('Primary recharge amount'),
      secondary_recharge_amount: z.string().optional().describe('Secondary recharge amount'),
      recharge_threshold: z.string().optional().describe('Balance threshold to trigger recharge'),
    },
    async ({ userId, ...input }) => {
      try {
        const user = await client.updateUser(userId, input);
        return formatResponse({ success: true, user });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // List API Keys
  server.tool(
    'easypost_list_api_keys',
    `List all API keys for the authenticated user and child accounts.`,
    {},
    async () => {
      try {
        const result = await client.listApiKeys();
        return formatResponse(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Create API Key
  server.tool(
    'easypost_create_api_key',
    `Create a new API key.

Requires a Production API Key.`,
    {
      mode: z.enum(['test', 'production']).describe('API key mode'),
    },
    async ({ mode }) => {
      try {
        const apiKey = await client.createApiKey(mode);
        return formatResponse({ success: true, api_key: apiKey });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Delete API Key
  server.tool(
    'easypost_delete_api_key',
    `Permanently delete an API key.

This cannot be undone.`,
    {
      apiKeyId: z.string().describe('The API key ID'),
    },
    async ({ apiKeyId }) => {
      try {
        await client.deleteApiKey(apiKeyId);
        return formatResponse({ success: true, message: `API key ${apiKeyId} deleted` });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Disable API Key
  server.tool(
    'easypost_disable_api_key',
    `Disable an API key.

The key can be re-enabled later.`,
    {
      apiKeyId: z.string().describe('The API key ID'),
    },
    async ({ apiKeyId }) => {
      try {
        const apiKey = await client.disableApiKey(apiKeyId);
        return formatResponse({ success: true, api_key: apiKey });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Enable API Key
  server.tool(
    'easypost_enable_api_key',
    `Re-enable a disabled API key.`,
    {
      apiKeyId: z.string().describe('The API key ID'),
    },
    async ({ apiKeyId }) => {
      try {
        const apiKey = await client.enableApiKey(apiKeyId);
        return formatResponse({ success: true, api_key: apiKey });
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
