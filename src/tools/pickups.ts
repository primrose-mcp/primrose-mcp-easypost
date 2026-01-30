/**
 * Pickup Tools
 *
 * MCP tools for EasyPost carrier pickup scheduling.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { EasyPostClient } from '../client.js';
import type { PickupCreateInput } from '../types/entities.js';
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

export function registerPickupTools(server: McpServer, client: EasyPostClient): void {
  // Create Pickup
  server.tool(
    'easypost_create_pickup',
    `Create a new pickup request.

Requires an existing purchased Shipment or Batch.
Supported carriers: UPS, USPS, FedEx, DHL Express, Canada Post, and others.`,
    {
      address: addressInputSchema.describe('Pickup address'),
      shipmentId: z.string().optional().describe('Shipment ID to pick up'),
      batchId: z.string().optional().describe('Batch ID to pick up'),
      min_datetime: z.string().describe('Earliest pickup time (ISO 8601)'),
      max_datetime: z.string().describe('Latest pickup time (ISO 8601)'),
      is_account_address: z.boolean().optional().describe('Use account address'),
      instructions: z.string().optional().describe('Pickup instructions'),
      carrier_accounts: z.array(z.string()).optional().describe('Carrier account IDs'),
    },
    async (input) => {
      try {
        const pickupInput: PickupCreateInput = {
          address: input.address.id ? { id: input.address.id } : input.address as PickupCreateInput['address'],
          min_datetime: input.min_datetime,
          max_datetime: input.max_datetime,
          shipment: input.shipmentId ? { id: input.shipmentId } : undefined,
          batch: input.batchId ? { id: input.batchId } : undefined,
          is_account_address: input.is_account_address,
          instructions: input.instructions,
          carrier_accounts: input.carrier_accounts,
        };

        const pickup = await client.createPickup(pickupInput);
        return formatResponse({ success: true, pickup });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Pickup
  server.tool(
    'easypost_get_pickup',
    `Retrieve a pickup by its ID.`,
    {
      pickupId: z.string().describe('The pickup ID (starts with "pickup_")'),
    },
    async ({ pickupId }) => {
      try {
        const pickup = await client.getPickup(pickupId);
        return formatResponse(pickup);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // List Pickups
  server.tool(
    'easypost_list_pickups',
    `List pickups with pagination.`,
    {
      pageSize: z.number().int().min(1).max(100).optional().describe('Number of pickups to return'),
      beforeId: z.string().optional().describe('Return pickups before this ID'),
      afterId: z.string().optional().describe('Return pickups after this ID'),
    },
    async (params) => {
      try {
        const result = await client.listPickups(params);
        return formatResponse(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Buy Pickup
  server.tool(
    'easypost_buy_pickup',
    `Purchase a pickup with a selected carrier and service.`,
    {
      pickupId: z.string().describe('The pickup ID'),
      carrier: z.string().describe('Carrier name'),
      service: z.string().describe('Service level'),
    },
    async ({ pickupId, carrier, service }) => {
      try {
        const pickup = await client.buyPickup(pickupId, carrier, service);
        return formatResponse({ success: true, pickup });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Cancel Pickup
  server.tool(
    'easypost_cancel_pickup',
    `Cancel a scheduled pickup.`,
    {
      pickupId: z.string().describe('The pickup ID to cancel'),
    },
    async ({ pickupId }) => {
      try {
        const pickup = await client.cancelPickup(pickupId);
        return formatResponse({ success: true, pickup });
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
