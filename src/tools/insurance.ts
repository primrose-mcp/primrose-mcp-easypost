/**
 * Insurance Tools
 *
 * MCP tools for EasyPost insurance management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { EasyPostClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerInsuranceTools(server: McpServer, client: EasyPostClient): void {
  // Create Insurance
  server.tool(
    'easypost_create_insurance',
    `Create standalone insurance for a package purchased outside EasyPost.`,
    {
      trackingCode: z.string().describe('The tracking code'),
      carrier: z.string().describe('Carrier name'),
      amount: z.string().describe('Insurance amount (e.g., "100.00")'),
      toAddressId: z.string().optional().describe('Destination address ID'),
      fromAddressId: z.string().optional().describe('Origin address ID'),
      reference: z.string().optional().describe('Optional reference string'),
    },
    async ({ trackingCode, carrier, amount, toAddressId, fromAddressId, reference }) => {
      try {
        const insurance = await client.createInsurance({
          tracking_code: trackingCode,
          carrier,
          amount,
          to_address: toAddressId ? { id: toAddressId } : undefined,
          from_address: fromAddressId ? { id: fromAddressId } : undefined,
          reference,
        });
        return formatResponse({ success: true, insurance });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Insurance
  server.tool(
    'easypost_get_insurance',
    `Retrieve an insurance record by its ID.`,
    {
      insuranceId: z.string().describe('The insurance ID (starts with "ins_")'),
    },
    async ({ insuranceId }) => {
      try {
        const insurance = await client.getInsurance(insuranceId);
        return formatResponse(insurance);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // List Insurance
  server.tool(
    'easypost_list_insurance',
    `List insurance records with pagination.`,
    {
      pageSize: z.number().int().min(1).max(100).optional().describe('Number of records to return'),
      beforeId: z.string().optional().describe('Return records before this ID'),
      afterId: z.string().optional().describe('Return records after this ID'),
      startDatetime: z.string().optional().describe('Start datetime filter (ISO 8601)'),
      endDatetime: z.string().optional().describe('End datetime filter (ISO 8601)'),
    },
    async (params) => {
      try {
        const result = await client.listInsurance(params);
        return formatResponse(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Refund Insurance
  server.tool(
    'easypost_refund_insurance',
    `Refund standalone insurance.

Only eligible if tracking status is pre_transit, cancelled, or unknown.`,
    {
      insuranceId: z.string().describe('The insurance ID to refund'),
    },
    async ({ insuranceId }) => {
      try {
        const insurance = await client.refundInsurance(insuranceId);
        return formatResponse({ success: true, insurance });
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
