/**
 * Carrier Tools
 *
 * MCP tools for EasyPost carrier account and metadata management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { EasyPostClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerCarrierTools(server: McpServer, client: EasyPostClient): void {
  // List Carrier Accounts
  server.tool(
    'easypost_list_carrier_accounts',
    `List all carrier accounts associated with your account.`,
    {},
    async () => {
      try {
        const accounts = await client.listCarrierAccounts();
        return formatResponse({ carrier_accounts: accounts });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Carrier Account
  server.tool(
    'easypost_get_carrier_account',
    `Retrieve a carrier account by its ID.`,
    {
      carrierAccountId: z.string().describe('The carrier account ID (starts with "ca_")'),
    },
    async ({ carrierAccountId }) => {
      try {
        const account = await client.getCarrierAccount(carrierAccountId);
        return formatResponse(account);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Create Carrier Account
  server.tool(
    'easypost_create_carrier_account',
    `Create a new carrier account.

Requires a Production API Key. Some carriers require a custom workflow through the UI.`,
    {
      type: z.string().describe('Carrier type (e.g., "UpsAccount", "FedexAccount")'),
      description: z.string().optional().describe('Account description'),
      reference: z.string().optional().describe('Optional reference string'),
      credentials: z.record(z.string(), z.unknown()).optional().describe('Carrier-specific credentials'),
      test_credentials: z.record(z.string(), z.unknown()).optional().describe('Test mode credentials'),
    },
    async (input) => {
      try {
        const account = await client.createCarrierAccount(input);
        return formatResponse({ success: true, carrier_account: account });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Update Carrier Account
  server.tool(
    'easypost_update_carrier_account',
    `Update an existing carrier account.`,
    {
      carrierAccountId: z.string().describe('The carrier account ID'),
      description: z.string().optional().describe('New description'),
      reference: z.string().optional().describe('New reference string'),
      credentials: z.record(z.string(), z.unknown()).optional().describe('Updated credentials'),
      test_credentials: z.record(z.string(), z.unknown()).optional().describe('Updated test credentials'),
    },
    async ({ carrierAccountId, ...input }) => {
      try {
        const account = await client.updateCarrierAccount(carrierAccountId, input);
        return formatResponse({ success: true, carrier_account: account });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Delete Carrier Account
  server.tool(
    'easypost_delete_carrier_account',
    `Delete a carrier account.`,
    {
      carrierAccountId: z.string().describe('The carrier account ID to delete'),
    },
    async ({ carrierAccountId }) => {
      try {
        await client.deleteCarrierAccount(carrierAccountId);
        return formatResponse({ success: true, message: `Carrier account ${carrierAccountId} deleted` });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Carrier Metadata
  server.tool(
    'easypost_get_carrier_metadata',
    `Get metadata about carriers including service levels, predefined packages, and features.`,
    {
      carriers: z.array(z.string()).optional().describe('Filter by carrier names (e.g., ["usps", "fedex"])'),
      types: z.array(z.string()).optional().describe('Filter by metadata types (e.g., ["service_levels", "predefined_packages"])'),
    },
    async ({ carriers, types }) => {
      try {
        const metadata = await client.getCarrierMetadata(carriers, types);
        return formatResponse({ carriers: metadata });
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
