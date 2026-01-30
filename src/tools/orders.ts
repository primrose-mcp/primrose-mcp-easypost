/**
 * Order Tools
 *
 * MCP tools for EasyPost multi-parcel order management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { EasyPostClient } from '../client.js';
import type { OrderCreateInput } from '../types/entities.js';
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

export function registerOrderTools(server: McpServer, client: EasyPostClient): void {
  // Create Order
  server.tool(
    'easypost_create_order',
    `Create a new order for multi-parcel shipping.

Works with select carriers: AustraliaPost, DHLExpress, DPD, DPDUK, Fastway, FedEx, UPS, Purolator, LoomisExpress.
Maximum of 100 shipments per order.`,
    {
      to_address: addressInputSchema.describe('Destination address'),
      from_address: addressInputSchema.describe('Origin address'),
      shipments: z.array(z.object({
        parcel: parcelInputSchema.describe('Parcel details'),
      })).describe('Array of shipments (each with a parcel)'),
      reference: z.string().optional().describe('Optional reference string'),
      carrier_accounts: z.array(z.string()).optional().describe('Carrier account IDs'),
      // For one-call buy
      carrier: z.string().optional().describe('Carrier for one-call buy'),
      service: z.string().optional().describe('Service level for one-call buy'),
    },
    async (input) => {
      try {
        const orderInput: OrderCreateInput = {
          to_address: input.to_address.id ? { id: input.to_address.id } : input.to_address as OrderCreateInput['to_address'],
          from_address: input.from_address.id ? { id: input.from_address.id } : input.from_address as OrderCreateInput['from_address'],
          shipments: input.shipments.map((s) => ({
            parcel: s.parcel.id ? { id: s.parcel.id } : s.parcel as OrderCreateInput['shipments'][0]['parcel'],
          })),
          reference: input.reference,
          carrier_accounts: input.carrier_accounts,
          carrier: input.carrier,
          service: input.service,
        };

        const order = await client.createOrder(orderInput);
        return formatResponse({ success: true, order });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Order
  server.tool(
    'easypost_get_order',
    `Retrieve an order by its ID.`,
    {
      orderId: z.string().describe('The order ID (starts with "order_")'),
    },
    async ({ orderId }) => {
      try {
        const order = await client.getOrder(orderId);
        return formatResponse(order);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Buy Order
  server.tool(
    'easypost_buy_order',
    `Purchase an order with a specified carrier and service.

This will purchase all shipments in the order with the same carrier/service.`,
    {
      orderId: z.string().describe('The order ID'),
      carrier: z.string().describe('Carrier name'),
      service: z.string().describe('Service level'),
    },
    async ({ orderId, carrier, service }) => {
      try {
        const order = await client.buyOrder(orderId, carrier, service);
        return formatResponse({ success: true, order });
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
