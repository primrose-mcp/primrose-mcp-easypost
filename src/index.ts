/**
 * EasyPost MCP Server - Main Entry Point
 *
 * This file sets up the MCP server using Cloudflare's Agents SDK.
 *
 * MULTI-TENANT ARCHITECTURE:
 * Tenant credentials (API keys) are parsed from request headers,
 * allowing a single server deployment to serve multiple customers.
 *
 * Required Headers:
 * - X-EasyPost-API-Key: API key for EasyPost authentication
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { McpAgent } from 'agents/mcp';
import { createEasyPostClient } from './client.js';
import { registerAddressTools } from './tools/addresses.js';
import { registerBatchTools } from './tools/batches.js';
import { registerCarrierTools } from './tools/carriers.js';
import { registerCustomsTools } from './tools/customs.js';
import { registerEndShipperTools } from './tools/endshippers.js';
import { registerEventTools } from './tools/events.js';
import { registerInsuranceTools } from './tools/insurance.js';
import { registerOrderTools } from './tools/orders.js';
import { registerParcelTools } from './tools/parcels.js';
import { registerPickupTools } from './tools/pickups.js';
import { registerRateTools } from './tools/rates.js';
import { registerRefundTools } from './tools/refunds.js';
import { registerReportTools } from './tools/reports.js';
import { registerScanFormTools } from './tools/scanforms.js';
import { registerShipmentTools } from './tools/shipments.js';
import { registerTrackerTools } from './tools/trackers.js';
import { registerUserTools } from './tools/users.js';
import { registerWebhookTools } from './tools/webhooks.js';
import {
  type Env,
  type TenantCredentials,
  parseTenantCredentials,
  validateCredentials,
} from './types/env.js';

// =============================================================================
// MCP Server Configuration
// =============================================================================

const SERVER_NAME = 'primrose-mcp-easypost';
const SERVER_VERSION = '1.0.0';

// =============================================================================
// MCP Agent (Stateful - uses Durable Objects)
// =============================================================================

export class EasyPostMcpAgent extends McpAgent<Env> {
  server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  async init() {
    throw new Error(
      'Stateful mode (McpAgent) is not supported for multi-tenant deployments. ' +
        'Use the stateless /mcp endpoint with X-EasyPost-API-Key header instead.'
    );
  }
}

// =============================================================================
// Stateless MCP Server (Recommended - no Durable Objects needed)
// =============================================================================

function createStatelessServer(credentials: TenantCredentials): McpServer {
  const server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  const client = createEasyPostClient(credentials);

  // Register all tools
  registerAddressTools(server, client);
  registerParcelTools(server, client);
  registerShipmentTools(server, client);
  registerRateTools(server, client);
  registerTrackerTools(server, client);
  registerBatchTools(server, client);
  registerInsuranceTools(server, client);
  registerCustomsTools(server, client);
  registerCarrierTools(server, client);
  registerWebhookTools(server, client);
  registerOrderTools(server, client);
  registerPickupTools(server, client);
  registerScanFormTools(server, client);
  registerRefundTools(server, client);
  registerReportTools(server, client);
  registerEndShipperTools(server, client);
  registerEventTools(server, client);
  registerUserTools(server, client);

  // Test connection tool
  server.tool(
    'easypost_test_connection',
    'Test the connection to the EasyPost API',
    {},
    async () => {
      try {
        const result = await client.testConnection();
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  return server;
}

// =============================================================================
// Worker Export
// =============================================================================

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // Health check endpoint
    if (url.pathname === '/health') {
      return new Response(JSON.stringify({ status: 'ok', server: SERVER_NAME }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Stateless MCP with Streamable HTTP
    if (url.pathname === '/mcp' && request.method === 'POST') {
      const credentials = parseTenantCredentials(request);

      try {
        validateCredentials(credentials);
      } catch (error) {
        return new Response(
          JSON.stringify({
            error: 'Unauthorized',
            message: error instanceof Error ? error.message : 'Invalid credentials',
            required_headers: ['X-EasyPost-API-Key'],
          }),
          {
            status: 401,
            headers: { 'Content-Type': 'application/json' },
          }
        );
      }

      const server = createStatelessServer(credentials);
      const { createMcpHandler } = await import('agents/mcp');
      const handler = createMcpHandler(server);
      return handler(request, env, ctx);
    }

    // SSE endpoint for legacy clients
    if (url.pathname === '/sse') {
      return new Response('SSE endpoint requires Durable Objects. Enable in wrangler.jsonc.', {
        status: 501,
      });
    }

    // Default response
    return new Response(
      JSON.stringify({
        name: SERVER_NAME,
        version: SERVER_VERSION,
        description: 'EasyPost MCP Server for shipping operations',
        endpoints: {
          mcp: '/mcp (POST) - Streamable HTTP MCP endpoint',
          health: '/health - Health check',
        },
        authentication: {
          description: 'Pass EasyPost API key via request header',
          required_headers: {
            'X-EasyPost-API-Key': 'Your EasyPost API key (test or production)',
          },
        },
        available_tools: [
          // Addresses
          'easypost_create_address',
          'easypost_create_and_verify_address',
          'easypost_get_address',
          'easypost_list_addresses',
          'easypost_verify_address',
          // Parcels
          'easypost_create_parcel',
          'easypost_get_parcel',
          // Shipments
          'easypost_create_shipment',
          'easypost_get_shipment',
          'easypost_list_shipments',
          'easypost_buy_shipment',
          'easypost_refund_shipment',
          'easypost_rerate_shipment',
          'easypost_convert_label',
          'easypost_get_smartrates',
          'easypost_get_smartrate_delivery_date',
          'easypost_get_smartrate_precision_shipping',
          // Rates
          'easypost_get_rates',
          // Trackers
          'easypost_create_tracker',
          'easypost_get_tracker',
          'easypost_list_trackers',
          'easypost_delete_tracker',
          // Batches
          'easypost_create_batch',
          'easypost_get_batch',
          'easypost_list_batches',
          'easypost_add_shipments_to_batch',
          'easypost_remove_shipments_from_batch',
          'easypost_buy_batch',
          'easypost_create_batch_label',
          'easypost_create_batch_scan_form',
          // Insurance
          'easypost_create_insurance',
          'easypost_get_insurance',
          'easypost_list_insurance',
          'easypost_refund_insurance',
          // Customs
          'easypost_create_customs_info',
          'easypost_get_customs_info',
          'easypost_create_customs_item',
          'easypost_get_customs_item',
          // Carrier Accounts
          'easypost_list_carrier_accounts',
          'easypost_get_carrier_account',
          'easypost_create_carrier_account',
          'easypost_update_carrier_account',
          'easypost_delete_carrier_account',
          'easypost_get_carrier_metadata',
          // Webhooks
          'easypost_create_webhook',
          'easypost_get_webhook',
          'easypost_list_webhooks',
          'easypost_update_webhook',
          'easypost_delete_webhook',
          // Orders
          'easypost_create_order',
          'easypost_get_order',
          'easypost_buy_order',
          // Pickups
          'easypost_create_pickup',
          'easypost_get_pickup',
          'easypost_list_pickups',
          'easypost_buy_pickup',
          'easypost_cancel_pickup',
          // Scan Forms
          'easypost_create_scan_form',
          'easypost_get_scan_form',
          'easypost_list_scan_forms',
          // Refunds
          'easypost_create_refund',
          'easypost_get_refund',
          'easypost_list_refunds',
          // Reports
          'easypost_create_report',
          'easypost_get_report',
          'easypost_list_reports',
          // End Shippers
          'easypost_create_end_shipper',
          'easypost_get_end_shipper',
          'easypost_list_end_shippers',
          'easypost_update_end_shipper',
          // Events
          'easypost_get_event',
          'easypost_list_events',
          // Users & API Keys
          'easypost_get_user',
          'easypost_update_user',
          'easypost_list_api_keys',
          'easypost_create_api_key',
          'easypost_delete_api_key',
          'easypost_disable_api_key',
          'easypost_enable_api_key',
          // Connection
          'easypost_test_connection',
        ],
      }),
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
  },
};
