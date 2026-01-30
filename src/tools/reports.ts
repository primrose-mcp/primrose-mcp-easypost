/**
 * Report Tools
 *
 * MCP tools for EasyPost report generation.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { EasyPostClient } from '../client.js';
import type { ReportType } from '../types/entities.js';
import { formatError, formatResponse } from '../utils/formatters.js';

const reportTypeSchema = z.enum([
  'cash_flow',
  'insurance',
  'payment_log',
  'refund',
  'shipment',
  'shipment_invoice',
  'tracker',
]);

export function registerReportTools(server: McpServer, client: EasyPostClient): void {
  // Create Report
  server.tool(
    'easypost_create_report',
    `Generate a new report.

Reports are generated asynchronously. Check the report status for completion.
Date range must be no more than 31 days.`,
    {
      type: reportTypeSchema.describe('Report type'),
      start_date: z.string().describe('Start date (YYYY-MM-DD)'),
      end_date: z.string().describe('End date (YYYY-MM-DD)'),
      include_children: z.boolean().optional().describe('Include child user data'),
      send_email: z.boolean().optional().describe('Send report via email when ready'),
      columns: z.array(z.string()).optional().describe('Specific columns to include'),
    },
    async ({ type, ...input }) => {
      try {
        const report = await client.createReport(type as ReportType, input);
        return formatResponse({ success: true, report });
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Report
  server.tool(
    'easypost_get_report',
    `Retrieve a report by its ID.

Use this to check report status and get the download URL when ready.`,
    {
      reportId: z.string().describe('The report ID'),
    },
    async ({ reportId }) => {
      try {
        const report = await client.getReport(reportId);
        return formatResponse(report);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // List Reports
  server.tool(
    'easypost_list_reports',
    `List reports of a specific type with pagination.`,
    {
      type: reportTypeSchema.describe('Report type'),
      pageSize: z.number().int().min(1).max(100).optional().describe('Number of reports to return'),
      beforeId: z.string().optional().describe('Return reports before this ID'),
      afterId: z.string().optional().describe('Return reports after this ID'),
    },
    async ({ type, ...params }) => {
      try {
        const result = await client.listReports(type as ReportType, params);
        return formatResponse(result);
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
