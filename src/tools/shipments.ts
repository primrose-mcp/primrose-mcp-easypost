/**
 * Shipment Tools
 *
 * MCP tools for EasyPost shipment management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { EasyPostClient } from '../client.js';
import type { ShipmentCreateInput } from '../types/entities.js';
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

export function registerShipmentTools(server: McpServer, client: EasyPostClient): void {
  // Create Shipment
  server.tool(
    'easypost_create_shipment',
    `Create a new shipment in EasyPost.

Creates a shipment and automatically retrieves available rates.
Use existing IDs or provide full address/parcel data.

For one-call buy, include service and optionally carrier_accounts.`,
    {
      to_address: addressInputSchema.describe('Destination address'),
      from_address: addressInputSchema.describe('Origin address'),
      parcel: parcelInputSchema.describe('Parcel details'),
      customs_info_id: z.string().optional().describe('Customs info ID for international shipments'),
      reference: z.string().optional().describe('Optional reference string'),
      carrier_accounts: z.array(z.string()).optional().describe('Carrier account IDs to get rates from'),
      service: z.string().optional().describe('Service level for one-call buy'),
      carbon_offset: z.boolean().optional().describe('Whether to purchase carbon offset'),
      is_return: z.boolean().optional().describe('Whether this is a return shipment'),
    },
    async (input) => {
      try {
        const shipmentInput: ShipmentCreateInput = {
          to_address: input.to_address.id ? { id: input.to_address.id } : input.to_address as ShipmentCreateInput['to_address'],
          from_address: input.from_address.id ? { id: input.from_address.id } : input.from_address as ShipmentCreateInput['from_address'],
          parcel: input.parcel.id ? { id: input.parcel.id } : input.parcel as ShipmentCreateInput['parcel'],
          customs_info: input.customs_info_id ? { id: input.customs_info_id } : undefined,
          reference: input.reference,
          carrier_accounts: input.carrier_accounts,
          service: input.service,
          carbon_offset: input.carbon_offset,
          is_return: input.is_return,
        };

        const shipment = await client.createShipment(shipmentInput);
        return formatResponse({ success: true, shipment });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Shipment
  server.tool(
    'easypost_get_shipment',
    `Retrieve a shipment by its ID.`,
    {
      shipmentId: z.string().describe('The shipment ID (starts with "shp_")'),
    },
    async ({ shipmentId }) => {
      try {
        const shipment = await client.getShipment(shipmentId);
        return formatResponse(shipment);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // List Shipments
  server.tool(
    'easypost_list_shipments',
    `List shipments with pagination and filters.`,
    {
      pageSize: z.number().int().min(1).max(100).optional().describe('Number of shipments to return'),
      beforeId: z.string().optional().describe('Return shipments before this ID'),
      afterId: z.string().optional().describe('Return shipments after this ID'),
      startDatetime: z.string().optional().describe('Start datetime filter (ISO 8601)'),
      endDatetime: z.string().optional().describe('End datetime filter (ISO 8601)'),
      purchased: z.boolean().optional().describe('Filter by purchased status'),
      includeChildren: z.boolean().optional().describe('Include child user shipments'),
    },
    async (params) => {
      try {
        const result = await client.listShipments(params);
        return formatResponse(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Buy Shipment
  server.tool(
    'easypost_buy_shipment',
    `Purchase a shipment with a selected rate.

This will generate the shipping label and tracking code.`,
    {
      shipmentId: z.string().describe('The shipment ID'),
      rateId: z.string().describe('The rate ID to purchase'),
      insurance: z.string().optional().describe('Insurance amount (e.g., "100.00")'),
      endShipperId: z.string().optional().describe('End shipper ID for third-party billing'),
    },
    async ({ shipmentId, rateId, insurance, endShipperId }) => {
      try {
        const shipment = await client.buyShipment(shipmentId, rateId, insurance, endShipperId);
        return formatResponse({
          success: true,
          shipment,
          tracking_code: shipment.tracking_code,
          label_url: shipment.postage_label?.label_url,
        });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Refund Shipment
  server.tool(
    'easypost_refund_shipment',
    `Request a refund for a purchased shipment.`,
    {
      shipmentId: z.string().describe('The shipment ID to refund'),
    },
    async ({ shipmentId }) => {
      try {
        const shipment = await client.refundShipment(shipmentId);
        return formatResponse({ success: true, refund_status: shipment.refund_status, shipment });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Rerate Shipment
  server.tool(
    'easypost_rerate_shipment',
    `Regenerate rates for an existing shipment.

Use this to refresh rates if time has passed since shipment creation.`,
    {
      shipmentId: z.string().describe('The shipment ID to rerate'),
    },
    async ({ shipmentId }) => {
      try {
        const shipment = await client.rerateShipment(shipmentId);
        return formatResponse({ success: true, rates: shipment.rates });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Convert Label Format
  server.tool(
    'easypost_convert_label',
    `Convert a shipping label to a different format.`,
    {
      shipmentId: z.string().describe('The shipment ID'),
      format: z.enum(['PDF', 'ZPL', 'EPL2']).describe('Target label format'),
    },
    async ({ shipmentId, format }) => {
      try {
        const shipment = await client.convertLabel(shipmentId, format);
        return formatResponse({
          success: true,
          label: shipment.postage_label,
        });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get SmartRates
  server.tool(
    'easypost_get_smartrates',
    `Get SmartRate predictions for a shipment.

Returns transit time predictions across various percentiles for all rates.
Only available for US domestic shipments.`,
    {
      shipmentId: z.string().describe('The shipment ID'),
    },
    async ({ shipmentId }) => {
      try {
        const smartRates = await client.getSmartRates(shipmentId);
        return formatResponse(smartRates);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get SmartRate Delivery Date
  server.tool(
    'easypost_get_smartrate_delivery_date',
    `Get estimated delivery dates based on a planned ship date.`,
    {
      shipmentId: z.string().describe('The shipment ID'),
      plannedShipDate: z.string().describe('Planned ship date (YYYY-MM-DD)'),
    },
    async ({ shipmentId, plannedShipDate }) => {
      try {
        const rates = await client.getSmartRateDeliveryDate(shipmentId, plannedShipDate);
        return formatResponse(rates);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get SmartRate Precision Shipping
  server.tool(
    'easypost_get_smartrate_precision_shipping',
    `Get optimal ship dates to meet a desired delivery date.`,
    {
      shipmentId: z.string().describe('The shipment ID'),
      desiredDeliveryDate: z.string().describe('Desired delivery date (YYYY-MM-DD)'),
    },
    async ({ shipmentId, desiredDeliveryDate }) => {
      try {
        const rates = await client.getSmartRatePrecisionShipping(shipmentId, desiredDeliveryDate);
        return formatResponse(rates);
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
