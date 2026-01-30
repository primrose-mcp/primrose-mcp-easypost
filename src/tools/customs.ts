/**
 * Customs Tools
 *
 * MCP tools for EasyPost customs information management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { EasyPostClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

const customsItemSchema = z.object({
  description: z.string().describe('Item description'),
  quantity: z.number().describe('Quantity of items'),
  value: z.string().describe('Total value in USD (e.g., "25.00")'),
  weight: z.number().describe('Weight in ounces'),
  hs_tariff_number: z.string().optional().describe('HS tariff number'),
  code: z.string().optional().describe('Product code'),
  origin_country: z.string().optional().describe('Country of origin'),
  currency: z.string().optional().describe('Currency code (default: USD)'),
});

export function registerCustomsTools(server: McpServer, client: EasyPostClient): void {
  // Create Customs Info
  server.tool(
    'easypost_create_customs_info',
    `Create customs information for international shipments.`,
    {
      customs_items: z.array(customsItemSchema).describe('List of customs items'),
      contents_type: z.enum(['documents', 'gift', 'merchandise', 'other', 'returned_goods', 'sample']).optional().describe('Contents type'),
      contents_explanation: z.string().optional().describe('Explanation if contents_type is "other"'),
      customs_certify: z.boolean().optional().describe('Certify customs declaration'),
      customs_signer: z.string().optional().describe('Name of signer'),
      non_delivery_option: z.enum(['abandon', 'return']).optional().describe('Action if undeliverable'),
      restriction_type: z.enum(['none', 'other', 'quarantine', 'sanitary_phytosanitary_inspection']).optional().describe('Restriction type'),
      restriction_comments: z.string().optional().describe('Restriction comments'),
      eel_pfc: z.string().optional().describe('EEL/PFC value'),
      declaration: z.string().optional().describe('Declaration statement'),
    },
    async (input) => {
      try {
        const customsInfo = await client.createCustomsInfo(input);
        return formatResponse({ success: true, customs_info: customsInfo });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Customs Info
  server.tool(
    'easypost_get_customs_info',
    `Retrieve customs information by its ID.`,
    {
      customsInfoId: z.string().describe('The customs info ID (starts with "cstinfo_")'),
    },
    async ({ customsInfoId }) => {
      try {
        const customsInfo = await client.getCustomsInfo(customsInfoId);
        return formatResponse(customsInfo);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Create Customs Item
  server.tool(
    'easypost_create_customs_item',
    `Create a standalone customs item.`,
    {
      description: z.string().describe('Item description'),
      quantity: z.number().describe('Quantity of items'),
      value: z.string().describe('Total value in USD (e.g., "25.00")'),
      weight: z.number().describe('Weight in ounces'),
      hs_tariff_number: z.string().optional().describe('HS tariff number'),
      code: z.string().optional().describe('Product code'),
      origin_country: z.string().optional().describe('Country of origin'),
      currency: z.string().optional().describe('Currency code (default: USD)'),
    },
    async (input) => {
      try {
        const customsItem = await client.createCustomsItem(input);
        return formatResponse({ success: true, customs_item: customsItem });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Customs Item
  server.tool(
    'easypost_get_customs_item',
    `Retrieve a customs item by its ID.`,
    {
      customsItemId: z.string().describe('The customs item ID (starts with "cstitem_")'),
    },
    async ({ customsItemId }) => {
      try {
        const customsItem = await client.getCustomsItem(customsItemId);
        return formatResponse(customsItem);
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
