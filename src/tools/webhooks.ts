/**
 * Webhook Tools
 *
 * MCP tools for EasyPost webhook management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { EasyPostClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerWebhookTools(server: McpServer, client: EasyPostClient): void {
  // Create Webhook
  server.tool(
    'easypost_create_webhook',
    `Create a new webhook for event notifications.

Webhooks require HTTPS URLs with valid TLS certificates.`,
    {
      url: z.string().url().describe('Webhook URL (must be HTTPS)'),
      webhook_secret: z.string().optional().describe('HMAC secret for signature verification'),
    },
    async (input) => {
      try {
        const webhook = await client.createWebhook(input);
        return formatResponse({ success: true, webhook });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Webhook
  server.tool(
    'easypost_get_webhook',
    `Retrieve a webhook by its ID.`,
    {
      webhookId: z.string().describe('The webhook ID (starts with "hook_")'),
    },
    async ({ webhookId }) => {
      try {
        const webhook = await client.getWebhook(webhookId);
        return formatResponse(webhook);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // List Webhooks
  server.tool(
    'easypost_list_webhooks',
    `List all webhooks associated with your API key.`,
    {},
    async () => {
      try {
        const webhooks = await client.listWebhooks();
        return formatResponse({ webhooks });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Update Webhook
  server.tool(
    'easypost_update_webhook',
    `Update a webhook's settings.

Can be used to update the secret or re-enable a disabled webhook.`,
    {
      webhookId: z.string().describe('The webhook ID'),
      webhook_secret: z.string().optional().describe('New HMAC secret'),
    },
    async ({ webhookId, ...input }) => {
      try {
        const webhook = await client.updateWebhook(webhookId, input);
        return formatResponse({ success: true, webhook });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Delete Webhook
  server.tool(
    'easypost_delete_webhook',
    `Delete a webhook.`,
    {
      webhookId: z.string().describe('The webhook ID to delete'),
    },
    async ({ webhookId }) => {
      try {
        await client.deleteWebhook(webhookId);
        return formatResponse({ success: true, message: `Webhook ${webhookId} deleted` });
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
