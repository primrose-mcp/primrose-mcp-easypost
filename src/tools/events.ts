/**
 * Event Tools
 *
 * MCP tools for EasyPost event retrieval.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { EasyPostClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerEventTools(server: McpServer, client: EasyPostClient): void {
  // Get Event
  server.tool(
    'easypost_get_event',
    `Retrieve an event by its ID.`,
    {
      eventId: z.string().describe('The event ID (starts with "evt_")'),
    },
    async ({ eventId }) => {
      try {
        const event = await client.getEvent(eventId);
        return formatResponse(event);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // List Events
  server.tool(
    'easypost_list_events',
    `List events with pagination.

Events are webhook notifications triggered by object changes.`,
    {
      pageSize: z.number().int().min(1).max(100).optional().describe('Number of events to return'),
      beforeId: z.string().optional().describe('Return events before this ID'),
      afterId: z.string().optional().describe('Return events after this ID'),
      startDatetime: z.string().optional().describe('Start datetime filter (ISO 8601)'),
      endDatetime: z.string().optional().describe('End datetime filter (ISO 8601)'),
    },
    async (params) => {
      try {
        const result = await client.listEvents(params);
        return formatResponse(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
