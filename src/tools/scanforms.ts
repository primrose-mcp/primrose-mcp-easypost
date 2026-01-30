/**
 * Scan Form Tools
 *
 * MCP tools for EasyPost scan form (manifest) management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { EasyPostClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerScanFormTools(server: McpServer, client: EasyPostClient): void {
  // Create Scan Form
  server.tool(
    'easypost_create_scan_form',
    `Create a scan form (manifest) for multiple shipments.

A scan form allows you to hand over multiple packages to the carrier with a single barcode scan.`,
    {
      shipmentIds: z.array(z.string()).describe('Shipment IDs to include in the scan form'),
    },
    async ({ shipmentIds }) => {
      try {
        const scanForm = await client.createScanForm({
          shipments: shipmentIds.map((id) => ({ id })),
        });
        return formatResponse({ success: true, scan_form: scanForm });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Scan Form
  server.tool(
    'easypost_get_scan_form',
    `Retrieve a scan form by its ID.`,
    {
      scanFormId: z.string().describe('The scan form ID (starts with "sf_")'),
    },
    async ({ scanFormId }) => {
      try {
        const scanForm = await client.getScanForm(scanFormId);
        return formatResponse(scanForm);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // List Scan Forms
  server.tool(
    'easypost_list_scan_forms',
    `List scan forms with pagination.`,
    {
      pageSize: z.number().int().min(1).max(100).optional().describe('Number of scan forms to return'),
      beforeId: z.string().optional().describe('Return scan forms before this ID'),
      afterId: z.string().optional().describe('Return scan forms after this ID'),
    },
    async (params) => {
      try {
        const result = await client.listScanForms(params);
        return formatResponse(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
