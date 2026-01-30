/**
 * Parcel Tools
 *
 * MCP tools for EasyPost parcel management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { EasyPostClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerParcelTools(server: McpServer, client: EasyPostClient): void {
  // Create Parcel
  server.tool(
    'easypost_create_parcel',
    `Create a new parcel in EasyPost.

Dimensions are in inches, weight is in ounces.
Either provide dimensions (length, width, height) OR a predefined_package.`,
    {
      length: z.number().optional().describe('Length in inches'),
      width: z.number().optional().describe('Width in inches'),
      height: z.number().optional().describe('Height in inches'),
      weight: z.number().describe('Weight in ounces (required)'),
      predefined_package: z.string().optional().describe('Predefined package type (e.g., "FedExEnvelope", "USPSFlatRateBox")'),
    },
    async (input) => {
      try {
        const parcel = await client.createParcel(input);
        return formatResponse({ success: true, parcel });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Parcel
  server.tool(
    'easypost_get_parcel',
    `Retrieve a parcel by its ID.`,
    {
      parcelId: z.string().describe('The parcel ID (starts with "prcl_")'),
    },
    async ({ parcelId }) => {
      try {
        const parcel = await client.getParcel(parcelId);
        return formatResponse(parcel);
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
