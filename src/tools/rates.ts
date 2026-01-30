/**
 * Rate Tools
 *
 * MCP tools for EasyPost rate retrieval.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { EasyPostClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

const addressInputSchema = z.object({
  id: z.string().optional().describe('Existing address ID'),
  name: z.string().optional(),
  company: z.string().optional(),
  street1: z.string().optional(),
  street2: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zip: z.string().optional(),
  country: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().optional(),
});

const parcelInputSchema = z.object({
  id: z.string().optional().describe('Existing parcel ID'),
  length: z.number().optional(),
  width: z.number().optional(),
  height: z.number().optional(),
  weight: z.number().optional(),
  predefined_package: z.string().optional(),
});

export function registerRateTools(server: McpServer, client: EasyPostClient): void {
  // Get Rates (Beta)
  server.tool(
    'easypost_get_rates',
    `Get shipping rates without creating a shipment (Beta).

This is ideal for displaying or comparing rates without persisting Shipment objects.
Note: Rate objects returned do NOT include IDs.`,
    {
      to_address: addressInputSchema.describe('Destination address'),
      from_address: addressInputSchema.describe('Origin address'),
      parcel: parcelInputSchema.describe('Parcel details'),
      carrier_accounts: z.array(z.string()).optional().describe('Carrier account IDs to get rates from'),
    },
    async (input) => {
      try {
        const shipmentInput = {
          to_address: input.to_address.id ? { id: input.to_address.id } : input.to_address,
          from_address: input.from_address.id ? { id: input.from_address.id } : input.from_address,
          parcel: input.parcel.id ? { id: input.parcel.id } : input.parcel,
        };
        const rates = await client.getRates(
          shipmentInput as Parameters<typeof client.getRates>[0],
          input.carrier_accounts
        );
        return formatResponse({ rates });
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
