# EasyPost MCP Server

[![Primrose MCP](https://img.shields.io/badge/Primrose-MCP-blue)](https://primrose.dev/mcp/easypost)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A Model Context Protocol (MCP) server for EasyPost shipping API. Create shipments, get rates, print labels, track packages, and manage shipping operations through a standardized interface.

## Features

- **Address Verification** - Validate and standardize addresses
- **Batch Shipments** - Process multiple shipments at once
- **Carrier Accounts** - Manage carrier integrations
- **Customs Forms** - Handle international shipping documentation
- **End Shipper Management** - Manage shipper profiles
- **Event Tracking** - Monitor shipping events
- **Insurance** - Insure shipments
- **Order Management** - Process multi-package orders
- **Parcel Definitions** - Define package dimensions
- **Pickup Scheduling** - Schedule carrier pickups
- **Rate Shopping** - Compare rates across carriers
- **Refund Processing** - Handle shipment refunds
- **Report Generation** - Generate shipping reports
- **SCAN Forms** - Create end-of-day manifests
- **Shipment Creation** - Create and purchase shipping labels
- **Package Tracking** - Real-time tracking updates
- **User Management** - Manage API users
- **Webhook Configuration** - Set up event notifications

## Quick Start

The recommended way to use this MCP server is through the [Primrose SDK](https://www.npmjs.com/package/primrose-mcp):

```bash
npm install primrose-mcp
```

```typescript
import { PrimroseClient } from 'primrose-mcp';

const client = new PrimroseClient({
  service: 'easypost',
  headers: {
    'X-EasyPost-API-Key': 'your-api-key'
  }
});

// Create a shipment
const shipment = await client.call('easypost_create_shipment', {
  from_address: { ... },
  to_address: { ... },
  parcel: { weight: 16 }
});
```

## Manual Installation

If you prefer to run the MCP server directly:

```bash
# Clone the repository
git clone https://github.com/primrose-ai/primrose-mcp-easypost.git
cd primrose-mcp-easypost

# Install dependencies
npm install

# Build the project
npm run build

# Start the server
npm start
```

## Configuration

### Required Headers

| Header | Description |
|--------|-------------|
| `X-EasyPost-API-Key` | Your EasyPost API key (test or production) |

### Getting Your API Key

1. Sign up at [EasyPost](https://www.easypost.com)
2. Navigate to API Keys in your dashboard
3. Use the test API key for development
4. Use the production API key for live shipments

## Available Tools

### Address Tools
- `easypost_create_address` - Create and verify an address
- `easypost_get_address` - Retrieve an address
- `easypost_verify_address` - Verify an existing address
- `easypost_list_addresses` - List all addresses

### Batch Tools
- `easypost_create_batch` - Create a batch of shipments
- `easypost_get_batch` - Get batch details
- `easypost_add_to_batch` - Add shipments to batch
- `easypost_remove_from_batch` - Remove shipments from batch
- `easypost_buy_batch` - Purchase all shipments in batch
- `easypost_generate_batch_label` - Generate batch labels

### Carrier Tools
- `easypost_list_carriers` - List carrier accounts
- `easypost_get_carrier` - Get carrier details
- `easypost_create_carrier` - Add a carrier account

### Customs Tools
- `easypost_create_customs_info` - Create customs declaration
- `easypost_create_customs_item` - Create customs line item

### End Shipper Tools
- `easypost_create_end_shipper` - Create end shipper
- `easypost_list_end_shippers` - List end shippers
- `easypost_update_end_shipper` - Update end shipper

### Event Tools
- `easypost_list_events` - List webhook events
- `easypost_get_event` - Get event details

### Insurance Tools
- `easypost_create_insurance` - Insure a shipment
- `easypost_get_insurance` - Get insurance details
- `easypost_list_insurances` - List all insurance records

### Order Tools
- `easypost_create_order` - Create a multi-parcel order
- `easypost_get_order` - Get order details
- `easypost_buy_order` - Purchase order labels

### Parcel Tools
- `easypost_create_parcel` - Create a parcel definition
- `easypost_get_parcel` - Get parcel details

### Pickup Tools
- `easypost_create_pickup` - Schedule a pickup
- `easypost_get_pickup` - Get pickup details
- `easypost_buy_pickup` - Confirm pickup
- `easypost_cancel_pickup` - Cancel a pickup

### Rate Tools
- `easypost_get_rates` - Get shipping rates
- `easypost_get_smartrate` - Get SmartRate predictions

### Refund Tools
- `easypost_refund_shipment` - Request a refund
- `easypost_list_refunds` - List refund requests

### Report Tools
- `easypost_create_report` - Generate a report
- `easypost_get_report` - Get report details
- `easypost_list_reports` - List reports

### SCAN Form Tools
- `easypost_create_scanform` - Create a SCAN form
- `easypost_get_scanform` - Get SCAN form details
- `easypost_list_scanforms` - List SCAN forms

### Shipment Tools
- `easypost_create_shipment` - Create a shipment
- `easypost_get_shipment` - Get shipment details
- `easypost_buy_shipment` - Purchase a label
- `easypost_list_shipments` - List shipments
- `easypost_regenerate_rates` - Refresh rates
- `easypost_get_label` - Download shipping label

### Tracker Tools
- `easypost_create_tracker` - Create a tracker
- `easypost_get_tracker` - Get tracking details
- `easypost_list_trackers` - List all trackers

### User Tools
- `easypost_get_user` - Get user details
- `easypost_update_user` - Update user settings

### Webhook Tools
- `easypost_create_webhook` - Create a webhook
- `easypost_list_webhooks` - List webhooks
- `easypost_update_webhook` - Update a webhook
- `easypost_delete_webhook` - Delete a webhook

## Development

```bash
# Run in development mode with hot reload
npm run dev

# Run tests
npm test

# Lint code
npm run lint

# Type check
npm run typecheck
```

## Related Resources

- [Primrose SDK Documentation](https://primrose.dev/docs)
- [EasyPost API Documentation](https://www.easypost.com/docs/api)
- [Model Context Protocol](https://modelcontextprotocol.io)
