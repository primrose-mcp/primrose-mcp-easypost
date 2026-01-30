/**
 * EndShipper Tools
 *
 * MCP tools for EasyPost end shipper management (for third-party billing).
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { EasyPostClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerEndShipperTools(server: McpServer, client: EasyPostClient): void {
  // Create EndShipper
  server.tool(
    'easypost_create_end_shipper',
    `Create a new end shipper for third-party billing.

At least one of name or company is required.`,
    {
      name: z.string().optional().describe('Name of person'),
      company: z.string().optional().describe('Company name'),
      street1: z.string().describe('First line of address'),
      street2: z.string().optional().describe('Second line of address'),
      city: z.string().describe('City'),
      state: z.string().describe('State'),
      zip: z.string().describe('ZIP code'),
      country: z.string().describe('Country code (US only)'),
      phone: z.string().describe('Phone number (required)'),
      email: z.string().describe('Email address (required)'),
    },
    async (input) => {
      try {
        const endShipper = await client.createEndShipper(input);
        return formatResponse({ success: true, end_shipper: endShipper });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get EndShipper
  server.tool(
    'easypost_get_end_shipper',
    `Retrieve an end shipper by its ID.`,
    {
      endShipperId: z.string().describe('The end shipper ID (starts with "es_")'),
    },
    async ({ endShipperId }) => {
      try {
        const endShipper = await client.getEndShipper(endShipperId);
        return formatResponse(endShipper);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // List EndShippers
  server.tool(
    'easypost_list_end_shippers',
    `List end shippers with pagination.`,
    {
      pageSize: z.number().int().min(1).max(100).optional().describe('Number of end shippers to return'),
      afterId: z.string().optional().describe('Return end shippers after this ID'),
    },
    async (params) => {
      try {
        const result = await client.listEndShippers(params);
        return formatResponse(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Update EndShipper
  server.tool(
    'easypost_update_end_shipper',
    `Update an existing end shipper.`,
    {
      endShipperId: z.string().describe('The end shipper ID'),
      name: z.string().optional().describe('Name of person'),
      company: z.string().optional().describe('Company name'),
      street1: z.string().optional().describe('First line of address'),
      street2: z.string().optional().describe('Second line of address'),
      city: z.string().optional().describe('City'),
      state: z.string().optional().describe('State'),
      zip: z.string().optional().describe('ZIP code'),
      country: z.string().optional().describe('Country code'),
      phone: z.string().optional().describe('Phone number'),
      email: z.string().optional().describe('Email address'),
    },
    async ({ endShipperId, ...input }) => {
      try {
        const endShipper = await client.updateEndShipper(endShipperId, input);
        return formatResponse({ success: true, end_shipper: endShipper });
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
