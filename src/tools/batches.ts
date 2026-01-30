/**
 * Batch Tools
 *
 * MCP tools for EasyPost batch shipment operations.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { EasyPostClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerBatchTools(server: McpServer, client: EasyPostClient): void {
  // Create Batch
  server.tool(
    'easypost_create_batch',
    `Create a new batch for bulk shipment operations.

It is recommended to keep each batch under 1,000 shipments to avoid timeout errors.`,
    {
      shipmentIds: z.array(z.string()).optional().describe('Shipment IDs to add to the batch'),
      reference: z.string().optional().describe('Optional reference string'),
    },
    async ({ shipmentIds, reference }) => {
      try {
        const input: Record<string, unknown> = {};
        if (shipmentIds) input.shipments = shipmentIds.map((id) => ({ id }));
        if (reference) input.reference = reference;
        const batch = await client.createBatch(input);
        return formatResponse({ success: true, batch });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Batch
  server.tool(
    'easypost_get_batch',
    `Retrieve a batch by its ID.`,
    {
      batchId: z.string().describe('The batch ID (starts with "batch_")'),
    },
    async ({ batchId }) => {
      try {
        const batch = await client.getBatch(batchId);
        return formatResponse(batch);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // List Batches
  server.tool(
    'easypost_list_batches',
    `List batches with pagination.`,
    {
      pageSize: z.number().int().min(1).max(100).optional().describe('Number of batches to return'),
      beforeId: z.string().optional().describe('Return batches before this ID'),
      afterId: z.string().optional().describe('Return batches after this ID'),
    },
    async (params) => {
      try {
        const result = await client.listBatches(params);
        return formatResponse(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Add Shipments to Batch
  server.tool(
    'easypost_add_shipments_to_batch',
    `Add shipments to an existing batch.`,
    {
      batchId: z.string().describe('The batch ID'),
      shipmentIds: z.array(z.string()).describe('Shipment IDs to add'),
    },
    async ({ batchId, shipmentIds }) => {
      try {
        const batch = await client.addShipmentsToBatch(
          batchId,
          shipmentIds.map((id) => ({ id }))
        );
        return formatResponse({ success: true, batch });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Remove Shipments from Batch
  server.tool(
    'easypost_remove_shipments_from_batch',
    `Remove shipments from a batch.`,
    {
      batchId: z.string().describe('The batch ID'),
      shipmentIds: z.array(z.string()).describe('Shipment IDs to remove'),
    },
    async ({ batchId, shipmentIds }) => {
      try {
        const batch = await client.removeShipmentsFromBatch(
          batchId,
          shipmentIds.map((id) => ({ id }))
        );
        return formatResponse({ success: true, batch });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Buy Batch
  server.tool(
    'easypost_buy_batch',
    `Purchase all shipments in a batch.

This is an asynchronous operation. Check the batch status for completion.`,
    {
      batchId: z.string().describe('The batch ID'),
    },
    async ({ batchId }) => {
      try {
        const batch = await client.buyBatch(batchId);
        return formatResponse({ success: true, state: batch.state, batch });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Create Batch Label
  server.tool(
    'easypost_create_batch_label',
    `Generate consolidated labels for all shipments in a batch.

All shipments must have "postage_purchased" status.`,
    {
      batchId: z.string().describe('The batch ID'),
      format: z.enum(['PDF', 'ZPL', 'EPL2']).describe('Label format'),
    },
    async ({ batchId, format }) => {
      try {
        const batch = await client.createBatchLabel(batchId, format);
        return formatResponse({ success: true, label_url: batch.label_url, batch });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Create Batch Scan Form
  server.tool(
    'easypost_create_batch_scan_form',
    `Create a scan form manifest for a batch.`,
    {
      batchId: z.string().describe('The batch ID'),
    },
    async ({ batchId }) => {
      try {
        const batch = await client.createBatchScanForm(batchId);
        return formatResponse({ success: true, scan_form: batch.scan_form, batch });
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
