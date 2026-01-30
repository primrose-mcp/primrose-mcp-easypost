/**
 * Refund Tools
 *
 * MCP tools for EasyPost shipment refund management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { EasyPostClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerRefundTools(server: McpServer, client: EasyPostClient): void {
  // Create Refund
  server.tool(
    'easypost_create_refund',
    `Create refunds for one or more tracking codes.

Returns an array of Refund objects for bulk processing.`,
    {
      carrier: z.string().describe('Carrier name'),
      trackingCodes: z.array(z.string()).describe('Tracking codes to refund'),
    },
    async ({ carrier, trackingCodes }) => {
      try {
        const refunds = await client.createRefund({
          carrier,
          tracking_codes: trackingCodes,
        });
        return formatResponse({ success: true, refunds });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Refund
  server.tool(
    'easypost_get_refund',
    `Retrieve a refund by its ID.`,
    {
      refundId: z.string().describe('The refund ID (starts with "rfnd_")'),
    },
    async ({ refundId }) => {
      try {
        const refund = await client.getRefund(refundId);
        return formatResponse(refund);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // List Refunds
  server.tool(
    'easypost_list_refunds',
    `List refunds with pagination.`,
    {
      pageSize: z.number().int().min(1).max(100).optional().describe('Number of refunds to return'),
      beforeId: z.string().optional().describe('Return refunds before this ID'),
      afterId: z.string().optional().describe('Return refunds after this ID'),
      startDatetime: z.string().optional().describe('Start datetime filter (ISO 8601)'),
      endDatetime: z.string().optional().describe('End datetime filter (ISO 8601)'),
    },
    async (params) => {
      try {
        const result = await client.listRefunds(params);
        return formatResponse(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
