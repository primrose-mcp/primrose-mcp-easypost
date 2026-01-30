/**
 * Tracker Tools
 *
 * MCP tools for EasyPost package tracking.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { EasyPostClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerTrackerTools(server: McpServer, client: EasyPostClient): void {
  // Create Tracker
  server.tool(
    'easypost_create_tracker',
    `Create a tracker for a package.

Note: Trackers are automatically created when purchasing shipments through EasyPost.
Use this for tracking packages purchased outside of EasyPost.`,
    {
      trackingCode: z.string().describe('The tracking code/number'),
      carrier: z.string().optional().describe('Carrier name (auto-detected if not provided)'),
    },
    async ({ trackingCode, carrier }) => {
      try {
        const tracker = await client.createTracker({ tracking_code: trackingCode, carrier });
        return formatResponse({ success: true, tracker });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Tracker
  server.tool(
    'easypost_get_tracker',
    `Retrieve a tracker by its ID.`,
    {
      trackerId: z.string().describe('The tracker ID (starts with "trk_")'),
    },
    async ({ trackerId }) => {
      try {
        const tracker = await client.getTracker(trackerId);
        return formatResponse(tracker);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // List Trackers
  server.tool(
    'easypost_list_trackers',
    `List trackers with pagination and filters.`,
    {
      pageSize: z.number().int().min(1).max(100).optional().describe('Number of trackers to return'),
      beforeId: z.string().optional().describe('Return trackers before this ID'),
      afterId: z.string().optional().describe('Return trackers after this ID'),
      startDatetime: z.string().optional().describe('Start datetime filter (ISO 8601)'),
      endDatetime: z.string().optional().describe('End datetime filter (ISO 8601)'),
      trackingCodes: z.array(z.string()).optional().describe('Filter by tracking codes'),
      carrier: z.string().optional().describe('Filter by carrier'),
    },
    async (params) => {
      try {
        const result = await client.listTrackers(params);
        return formatResponse(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Delete Tracker
  server.tool(
    'easypost_delete_tracker',
    `Delete a tracker.

This will stop webhook events for this tracker.`,
    {
      trackerId: z.string().describe('The tracker ID to delete'),
    },
    async ({ trackerId }) => {
      try {
        await client.deleteTracker(trackerId);
        return formatResponse({ success: true, message: `Tracker ${trackerId} deleted` });
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
