/**
 * Address Tools
 *
 * MCP tools for EasyPost address management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { EasyPostClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

const addressSchema = {
  name: z.string().optional().describe('Name of person'),
  company: z.string().optional().describe('Company name'),
  street1: z.string().describe('First line of the address'),
  street2: z.string().optional().describe('Second line of the address'),
  city: z.string().describe('City'),
  state: z.string().describe('State or province'),
  zip: z.string().describe('ZIP or postal code'),
  country: z.string().describe('Country code (e.g., "US")'),
  phone: z.string().optional().describe('Phone number'),
  email: z.string().optional().describe('Email address'),
  residential: z.boolean().optional().describe('Whether this is a residential address'),
  federal_tax_id: z.string().optional().describe('Federal tax ID'),
  state_tax_id: z.string().optional().describe('State tax ID'),
};

export function registerAddressTools(server: McpServer, client: EasyPostClient): void {
  // Create Address
  server.tool(
    'easypost_create_address',
    `Create a new address in EasyPost.

Returns an Address object that can be used for shipments.`,
    {
      ...addressSchema,
      verify: z.array(z.string()).optional().describe('Verification checks to perform (e.g., ["zip4", "delivery"])'),
      verify_strict: z.array(z.string()).optional().describe('Strict verification checks'),
    },
    async (input) => {
      try {
        const address = await client.createAddress(input);
        return formatResponse({ success: true, address });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Create and Verify Address
  server.tool(
    'easypost_create_and_verify_address',
    `Create and verify an address in one request.

Combines address creation with strict verification. Returns an error if verification fails.`,
    addressSchema,
    async (input) => {
      try {
        const address = await client.createAndVerifyAddress(input);
        return formatResponse({ success: true, address });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Address
  server.tool(
    'easypost_get_address',
    `Retrieve an address by its ID.`,
    {
      addressId: z.string().describe('The address ID (starts with "adr_")'),
    },
    async ({ addressId }) => {
      try {
        const address = await client.getAddress(addressId);
        return formatResponse(address);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // List Addresses
  server.tool(
    'easypost_list_addresses',
    `List all addresses with pagination.`,
    {
      pageSize: z.number().int().min(1).max(100).optional().describe('Number of addresses to return (max 100)'),
      beforeId: z.string().optional().describe('Return addresses before this ID'),
      afterId: z.string().optional().describe('Return addresses after this ID'),
    },
    async ({ pageSize, beforeId, afterId }) => {
      try {
        const result = await client.listAddresses({ pageSize, beforeId, afterId });
        return formatResponse(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Verify Address
  server.tool(
    'easypost_verify_address',
    `Verify an existing address.

Performs address verification and returns updated address with verification results.`,
    {
      addressId: z.string().describe('The address ID to verify'),
    },
    async ({ addressId }) => {
      try {
        const address = await client.verifyAddress(addressId);
        return formatResponse(address);
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
