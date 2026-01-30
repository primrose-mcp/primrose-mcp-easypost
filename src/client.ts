/**
 * EasyPost API Client
 *
 * Handles all HTTP communication with the EasyPost API.
 *
 * MULTI-TENANT: This client receives credentials per-request via TenantCredentials,
 * allowing a single server to serve multiple tenants with different API keys.
 */

import type {
  Address,
  AddressCreateInput,
  ApiKey,
  Batch,
  BatchCreateInput,
  CarrierAccount,
  CarrierAccountCreateInput,
  CarrierAccountUpdateInput,
  CarrierMetadata,
  CustomsInfo,
  CustomsInfoCreateInput,
  CustomsItem,
  CustomsItemCreateInput,
  EndShipper,
  EndShipperCreateInput,
  EndShipperUpdateInput,
  Event,
  Insurance,
  InsuranceCreateInput,
  Order,
  OrderCreateInput,
  PaginatedResponse,
  PaginationParams,
  Parcel,
  ParcelCreateInput,
  Pickup,
  PickupCreateInput,
  Rate,
  Refund,
  RefundCreateInput,
  Report,
  ReportCreateInput,
  ReportType,
  ScanForm,
  ScanFormCreateInput,
  Shipment,
  ShipmentCreateInput,
  SmartRate,
  Tracker,
  TrackerCreateInput,
  User,
  UserUpdateInput,
  Webhook,
  WebhookCreateInput,
  WebhookUpdateInput,
} from './types/entities.js';
import type { TenantCredentials } from './types/env.js';
import { AuthenticationError, EasyPostApiError, RateLimitError } from './utils/errors.js';

// =============================================================================
// Configuration
// =============================================================================

const API_BASE_URL = 'https://api.easypost.com/v2';
const API_BETA_URL = 'https://api.easypost.com/beta';

// =============================================================================
// EasyPost Client Interface
// =============================================================================

export interface EasyPostClient {
  // Connection
  testConnection(): Promise<{ connected: boolean; message: string }>;

  // Addresses
  createAddress(input: AddressCreateInput): Promise<Address>;
  createAndVerifyAddress(input: AddressCreateInput): Promise<Address>;
  getAddress(id: string): Promise<Address>;
  listAddresses(params?: PaginationParams): Promise<PaginatedResponse<Address>>;
  verifyAddress(id: string): Promise<Address>;

  // Parcels
  createParcel(input: ParcelCreateInput): Promise<Parcel>;
  getParcel(id: string): Promise<Parcel>;

  // Shipments
  createShipment(input: ShipmentCreateInput): Promise<Shipment>;
  getShipment(id: string): Promise<Shipment>;
  listShipments(
    params?: PaginationParams & { purchased?: boolean; includeChildren?: boolean }
  ): Promise<PaginatedResponse<Shipment>>;
  buyShipment(id: string, rateId: string, insurance?: string, endShipperId?: string): Promise<Shipment>;
  refundShipment(id: string): Promise<Shipment>;
  rerateShipment(id: string): Promise<Shipment>;
  convertLabel(id: string, format: 'PDF' | 'ZPL' | 'EPL2'): Promise<Shipment>;
  getSmartRates(id: string): Promise<SmartRate[]>;
  getSmartRateDeliveryDate(id: string, plannedShipDate: string): Promise<Rate[]>;
  getSmartRatePrecisionShipping(id: string, desiredDeliveryDate: string): Promise<Rate[]>;

  // Rates (beta)
  getRates(shipment: ShipmentCreateInput, carrierAccounts?: string[]): Promise<Rate[]>;

  // Trackers
  createTracker(input: TrackerCreateInput): Promise<Tracker>;
  getTracker(id: string): Promise<Tracker>;
  listTrackers(
    params?: PaginationParams & { trackingCodes?: string[]; carrier?: string }
  ): Promise<PaginatedResponse<Tracker>>;
  deleteTracker(id: string): Promise<void>;

  // Batches
  createBatch(input: BatchCreateInput): Promise<Batch>;
  getBatch(id: string): Promise<Batch>;
  listBatches(params?: PaginationParams): Promise<PaginatedResponse<Batch>>;
  addShipmentsToBatch(id: string, shipments: Array<{ id: string }>): Promise<Batch>;
  removeShipmentsFromBatch(id: string, shipments: Array<{ id: string }>): Promise<Batch>;
  buyBatch(id: string): Promise<Batch>;
  createBatchLabel(id: string, format: 'PDF' | 'ZPL' | 'EPL2'): Promise<Batch>;
  createBatchScanForm(id: string): Promise<Batch>;

  // Insurance
  createInsurance(input: InsuranceCreateInput): Promise<Insurance>;
  getInsurance(id: string): Promise<Insurance>;
  listInsurance(params?: PaginationParams): Promise<PaginatedResponse<Insurance>>;
  refundInsurance(id: string): Promise<Insurance>;

  // Customs Info
  createCustomsInfo(input: CustomsInfoCreateInput): Promise<CustomsInfo>;
  getCustomsInfo(id: string): Promise<CustomsInfo>;

  // Customs Item
  createCustomsItem(input: CustomsItemCreateInput): Promise<CustomsItem>;
  getCustomsItem(id: string): Promise<CustomsItem>;

  // Carrier Accounts
  createCarrierAccount(input: CarrierAccountCreateInput): Promise<CarrierAccount>;
  getCarrierAccount(id: string): Promise<CarrierAccount>;
  listCarrierAccounts(): Promise<CarrierAccount[]>;
  updateCarrierAccount(id: string, input: CarrierAccountUpdateInput): Promise<CarrierAccount>;
  deleteCarrierAccount(id: string): Promise<void>;

  // Carrier Metadata
  getCarrierMetadata(carriers?: string[], types?: string[]): Promise<CarrierMetadata[]>;

  // Webhooks
  createWebhook(input: WebhookCreateInput): Promise<Webhook>;
  getWebhook(id: string): Promise<Webhook>;
  listWebhooks(): Promise<Webhook[]>;
  updateWebhook(id: string, input: WebhookUpdateInput): Promise<Webhook>;
  deleteWebhook(id: string): Promise<void>;

  // Orders
  createOrder(input: OrderCreateInput): Promise<Order>;
  getOrder(id: string): Promise<Order>;
  buyOrder(id: string, carrier: string, service: string): Promise<Order>;

  // Pickups
  createPickup(input: PickupCreateInput): Promise<Pickup>;
  getPickup(id: string): Promise<Pickup>;
  listPickups(params?: PaginationParams): Promise<PaginatedResponse<Pickup>>;
  buyPickup(id: string, carrier: string, service: string): Promise<Pickup>;
  cancelPickup(id: string): Promise<Pickup>;

  // Scan Forms
  createScanForm(input: ScanFormCreateInput): Promise<ScanForm>;
  getScanForm(id: string): Promise<ScanForm>;
  listScanForms(params?: PaginationParams): Promise<PaginatedResponse<ScanForm>>;

  // Refunds
  createRefund(input: RefundCreateInput): Promise<Refund[]>;
  getRefund(id: string): Promise<Refund>;
  listRefunds(params?: PaginationParams): Promise<PaginatedResponse<Refund>>;

  // Reports
  createReport(type: ReportType, input: ReportCreateInput): Promise<Report>;
  getReport(id: string): Promise<Report>;
  listReports(type: ReportType, params?: PaginationParams): Promise<PaginatedResponse<Report>>;

  // End Shippers
  createEndShipper(input: EndShipperCreateInput): Promise<EndShipper>;
  getEndShipper(id: string): Promise<EndShipper>;
  listEndShippers(params?: PaginationParams): Promise<PaginatedResponse<EndShipper>>;
  updateEndShipper(id: string, input: EndShipperUpdateInput): Promise<EndShipper>;

  // Events
  getEvent(id: string): Promise<Event>;
  listEvents(params?: PaginationParams): Promise<PaginatedResponse<Event>>;

  // Users
  getUser(id?: string): Promise<User>;
  updateUser(id: string, input: UserUpdateInput): Promise<User>;

  // API Keys
  listApiKeys(): Promise<{ keys: ApiKey[]; children?: Array<{ id: string; keys: ApiKey[] }> }>;
  createApiKey(mode: 'test' | 'production'): Promise<ApiKey>;
  deleteApiKey(id: string): Promise<void>;
  disableApiKey(id: string): Promise<ApiKey>;
  enableApiKey(id: string): Promise<ApiKey>;
}

// =============================================================================
// EasyPost Client Implementation
// =============================================================================

class EasyPostClientImpl implements EasyPostClient {
  private credentials: TenantCredentials;

  constructor(credentials: TenantCredentials) {
    this.credentials = credentials;
  }

  // ===========================================================================
  // HTTP Request Helper
  // ===========================================================================

  private getAuthHeaders(): Record<string, string> {
    if (!this.credentials.apiKey) {
      throw new AuthenticationError(
        'No API key provided. Include X-EasyPost-API-Key header.'
      );
    }

    const credentials = btoa(`${this.credentials.apiKey}:`);
    return {
      Authorization: `Basic ${credentials}`,
      'Content-Type': 'application/json',
    };
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    baseUrl: string = API_BASE_URL
  ): Promise<T> {
    const url = `${baseUrl}${endpoint}`;

    const response = await fetch(url, {
      ...options,
      headers: {
        ...this.getAuthHeaders(),
        ...(options.headers || {}),
      },
    });

    if (response.status === 429) {
      const retryAfter = response.headers.get('Retry-After');
      throw new RateLimitError('Rate limit exceeded', retryAfter ? parseInt(retryAfter, 10) : 60);
    }

    if (response.status === 401 || response.status === 403) {
      throw new AuthenticationError('Authentication failed. Check your API key.');
    }

    if (!response.ok) {
      const errorBody = await response.text();
      let message = `API error: ${response.status}`;
      try {
        const errorJson = JSON.parse(errorBody);
        if (errorJson.error) {
          message = errorJson.error.message || errorJson.error.code || message;
        }
      } catch {
        // Use default message
      }
      throw new EasyPostApiError(message, response.status);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return response.json() as Promise<T>;
  }

  private buildPaginationQuery(params?: PaginationParams): URLSearchParams {
    const query = new URLSearchParams();
    if (params?.pageSize) query.set('page_size', String(params.pageSize));
    if (params?.beforeId) query.set('before_id', params.beforeId);
    if (params?.afterId) query.set('after_id', params.afterId);
    if (params?.startDatetime) query.set('start_datetime', params.startDatetime);
    if (params?.endDatetime) query.set('end_datetime', params.endDatetime);
    return query;
  }

  // ===========================================================================
  // Connection
  // ===========================================================================

  async testConnection(): Promise<{ connected: boolean; message: string }> {
    try {
      await this.request<User>('/users');
      return { connected: true, message: 'Successfully connected to EasyPost API' };
    } catch (error) {
      return {
        connected: false,
        message: error instanceof Error ? error.message : 'Connection failed',
      };
    }
  }

  // ===========================================================================
  // Addresses
  // ===========================================================================

  async createAddress(input: AddressCreateInput): Promise<Address> {
    return this.request<Address>('/addresses', {
      method: 'POST',
      body: JSON.stringify({ address: input }),
    });
  }

  async createAndVerifyAddress(input: AddressCreateInput): Promise<Address> {
    return this.request<Address>('/addresses/create_and_verify', {
      method: 'POST',
      body: JSON.stringify({ address: input }),
    });
  }

  async getAddress(id: string): Promise<Address> {
    return this.request<Address>(`/addresses/${id}`);
  }

  async listAddresses(params?: PaginationParams): Promise<PaginatedResponse<Address>> {
    const query = this.buildPaginationQuery(params);
    const result = await this.request<{ addresses: Address[]; has_more: boolean }>(
      `/addresses?${query}`
    );
    return { items: result.addresses, hasMore: result.has_more };
  }

  async verifyAddress(id: string): Promise<Address> {
    return this.request<Address>(`/addresses/${id}/verify`);
  }

  // ===========================================================================
  // Parcels
  // ===========================================================================

  async createParcel(input: ParcelCreateInput): Promise<Parcel> {
    return this.request<Parcel>('/parcels', {
      method: 'POST',
      body: JSON.stringify({ parcel: input }),
    });
  }

  async getParcel(id: string): Promise<Parcel> {
    return this.request<Parcel>(`/parcels/${id}`);
  }

  // ===========================================================================
  // Shipments
  // ===========================================================================

  async createShipment(input: ShipmentCreateInput): Promise<Shipment> {
    return this.request<Shipment>('/shipments', {
      method: 'POST',
      body: JSON.stringify({ shipment: input }),
    });
  }

  async getShipment(id: string): Promise<Shipment> {
    return this.request<Shipment>(`/shipments/${id}`);
  }

  async listShipments(
    params?: PaginationParams & { purchased?: boolean; includeChildren?: boolean }
  ): Promise<PaginatedResponse<Shipment>> {
    const query = this.buildPaginationQuery(params);
    if (params?.purchased !== undefined) query.set('purchased', String(params.purchased));
    if (params?.includeChildren !== undefined) query.set('include_children', String(params.includeChildren));
    const result = await this.request<{ shipments: Shipment[]; has_more: boolean }>(
      `/shipments?${query}`
    );
    return { items: result.shipments, hasMore: result.has_more };
  }

  async buyShipment(id: string, rateId: string, insurance?: string, endShipperId?: string): Promise<Shipment> {
    const body: Record<string, unknown> = { rate: { id: rateId } };
    if (insurance) body.insurance = insurance;
    if (endShipperId) body.end_shipper_id = endShipperId;
    return this.request<Shipment>(`/shipments/${id}/buy`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async refundShipment(id: string): Promise<Shipment> {
    return this.request<Shipment>(`/shipments/${id}/refund`, {
      method: 'POST',
    });
  }

  async rerateShipment(id: string): Promise<Shipment> {
    return this.request<Shipment>(`/shipments/${id}/rerate`, {
      method: 'POST',
    });
  }

  async convertLabel(id: string, format: 'PDF' | 'ZPL' | 'EPL2'): Promise<Shipment> {
    return this.request<Shipment>(`/shipments/${id}/label?file_format=${format}`);
  }

  async getSmartRates(id: string): Promise<SmartRate[]> {
    const result = await this.request<{ smartrates: SmartRate[] }>(`/shipments/${id}/smartrate`);
    return result.smartrates;
  }

  async getSmartRateDeliveryDate(id: string, plannedShipDate: string): Promise<Rate[]> {
    const result = await this.request<{ rates: Rate[] }>(
      `/shipments/${id}/smartrate/delivery_date?planned_ship_date=${plannedShipDate}`
    );
    return result.rates;
  }

  async getSmartRatePrecisionShipping(id: string, desiredDeliveryDate: string): Promise<Rate[]> {
    const result = await this.request<{ rates: Rate[] }>(
      `/shipments/${id}/smartrate/precision_shipping?desired_delivery_date=${desiredDeliveryDate}`
    );
    return result.rates;
  }

  // ===========================================================================
  // Rates (beta)
  // ===========================================================================

  async getRates(shipment: ShipmentCreateInput, carrierAccounts?: string[]): Promise<Rate[]> {
    const body: Record<string, unknown> = { shipment };
    if (carrierAccounts) body.carrier_accounts = carrierAccounts;
    const result = await this.request<{ rates: Rate[] }>(
      '/rates',
      { method: 'POST', body: JSON.stringify(body) },
      API_BETA_URL
    );
    return result.rates;
  }

  // ===========================================================================
  // Trackers
  // ===========================================================================

  async createTracker(input: TrackerCreateInput): Promise<Tracker> {
    return this.request<Tracker>('/trackers', {
      method: 'POST',
      body: JSON.stringify({ tracker: input }),
    });
  }

  async getTracker(id: string): Promise<Tracker> {
    return this.request<Tracker>(`/trackers/${id}`);
  }

  async listTrackers(
    params?: PaginationParams & { trackingCodes?: string[]; carrier?: string }
  ): Promise<PaginatedResponse<Tracker>> {
    const query = this.buildPaginationQuery(params);
    if (params?.trackingCodes) query.set('tracking_codes', params.trackingCodes.join(','));
    if (params?.carrier) query.set('carrier', params.carrier);
    const result = await this.request<{ trackers: Tracker[]; has_more: boolean }>(
      `/trackers?${query}`
    );
    return { items: result.trackers, hasMore: result.has_more };
  }

  async deleteTracker(id: string): Promise<void> {
    await this.request<void>(`/trackers/${id}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Batches
  // ===========================================================================

  async createBatch(input: BatchCreateInput): Promise<Batch> {
    return this.request<Batch>('/batches', {
      method: 'POST',
      body: JSON.stringify({ batch: input }),
    });
  }

  async getBatch(id: string): Promise<Batch> {
    return this.request<Batch>(`/batches/${id}`);
  }

  async listBatches(params?: PaginationParams): Promise<PaginatedResponse<Batch>> {
    const query = this.buildPaginationQuery(params);
    const result = await this.request<{ batches: Batch[]; has_more: boolean }>(
      `/batches?${query}`
    );
    return { items: result.batches, hasMore: result.has_more };
  }

  async addShipmentsToBatch(id: string, shipments: Array<{ id: string }>): Promise<Batch> {
    return this.request<Batch>(`/batches/${id}/add_shipments`, {
      method: 'POST',
      body: JSON.stringify({ shipments }),
    });
  }

  async removeShipmentsFromBatch(id: string, shipments: Array<{ id: string }>): Promise<Batch> {
    return this.request<Batch>(`/batches/${id}/remove_shipments`, {
      method: 'POST',
      body: JSON.stringify({ shipments }),
    });
  }

  async buyBatch(id: string): Promise<Batch> {
    return this.request<Batch>(`/batches/${id}/buy`, { method: 'POST' });
  }

  async createBatchLabel(id: string, format: 'PDF' | 'ZPL' | 'EPL2'): Promise<Batch> {
    return this.request<Batch>(`/batches/${id}/label`, {
      method: 'POST',
      body: JSON.stringify({ file_format: format }),
    });
  }

  async createBatchScanForm(id: string): Promise<Batch> {
    return this.request<Batch>(`/batches/${id}/scan_form`, { method: 'POST' });
  }

  // ===========================================================================
  // Insurance
  // ===========================================================================

  async createInsurance(input: InsuranceCreateInput): Promise<Insurance> {
    return this.request<Insurance>('/insurances', {
      method: 'POST',
      body: JSON.stringify({ insurance: input }),
    });
  }

  async getInsurance(id: string): Promise<Insurance> {
    return this.request<Insurance>(`/insurances/${id}`);
  }

  async listInsurance(params?: PaginationParams): Promise<PaginatedResponse<Insurance>> {
    const query = this.buildPaginationQuery(params);
    const result = await this.request<{ insurances: Insurance[]; has_more: boolean }>(
      `/insurances?${query}`
    );
    return { items: result.insurances, hasMore: result.has_more };
  }

  async refundInsurance(id: string): Promise<Insurance> {
    return this.request<Insurance>(`/insurances/${id}/refund`, { method: 'POST' });
  }

  // ===========================================================================
  // Customs Info
  // ===========================================================================

  async createCustomsInfo(input: CustomsInfoCreateInput): Promise<CustomsInfo> {
    return this.request<CustomsInfo>('/customs_infos', {
      method: 'POST',
      body: JSON.stringify({ customs_info: input }),
    });
  }

  async getCustomsInfo(id: string): Promise<CustomsInfo> {
    return this.request<CustomsInfo>(`/customs_infos/${id}`);
  }

  // ===========================================================================
  // Customs Item
  // ===========================================================================

  async createCustomsItem(input: CustomsItemCreateInput): Promise<CustomsItem> {
    return this.request<CustomsItem>('/customs_items', {
      method: 'POST',
      body: JSON.stringify({ customs_item: input }),
    });
  }

  async getCustomsItem(id: string): Promise<CustomsItem> {
    return this.request<CustomsItem>(`/customs_items/${id}`);
  }

  // ===========================================================================
  // Carrier Accounts
  // ===========================================================================

  async createCarrierAccount(input: CarrierAccountCreateInput): Promise<CarrierAccount> {
    return this.request<CarrierAccount>('/carrier_accounts', {
      method: 'POST',
      body: JSON.stringify({ carrier_account: input }),
    });
  }

  async getCarrierAccount(id: string): Promise<CarrierAccount> {
    return this.request<CarrierAccount>(`/carrier_accounts/${id}`);
  }

  async listCarrierAccounts(): Promise<CarrierAccount[]> {
    return this.request<CarrierAccount[]>('/carrier_accounts');
  }

  async updateCarrierAccount(id: string, input: CarrierAccountUpdateInput): Promise<CarrierAccount> {
    return this.request<CarrierAccount>(`/carrier_accounts/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ carrier_account: input }),
    });
  }

  async deleteCarrierAccount(id: string): Promise<void> {
    await this.request<void>(`/carrier_accounts/${id}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Carrier Metadata
  // ===========================================================================

  async getCarrierMetadata(carriers?: string[], types?: string[]): Promise<CarrierMetadata[]> {
    const query = new URLSearchParams();
    if (carriers) query.set('carriers', carriers.join(','));
    if (types) query.set('types', types.join(','));
    const result = await this.request<{ carriers: CarrierMetadata[] }>(
      `/metadata/carriers?${query}`
    );
    return result.carriers;
  }

  // ===========================================================================
  // Webhooks
  // ===========================================================================

  async createWebhook(input: WebhookCreateInput): Promise<Webhook> {
    return this.request<Webhook>('/webhooks', {
      method: 'POST',
      body: JSON.stringify({ webhook: input }),
    });
  }

  async getWebhook(id: string): Promise<Webhook> {
    return this.request<Webhook>(`/webhooks/${id}`);
  }

  async listWebhooks(): Promise<Webhook[]> {
    return this.request<Webhook[]>('/webhooks');
  }

  async updateWebhook(id: string, input: WebhookUpdateInput): Promise<Webhook> {
    return this.request<Webhook>(`/webhooks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ webhook: input }),
    });
  }

  async deleteWebhook(id: string): Promise<void> {
    await this.request<void>(`/webhooks/${id}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Orders
  // ===========================================================================

  async createOrder(input: OrderCreateInput): Promise<Order> {
    return this.request<Order>('/orders', {
      method: 'POST',
      body: JSON.stringify({ order: input }),
    });
  }

  async getOrder(id: string): Promise<Order> {
    return this.request<Order>(`/orders/${id}`);
  }

  async buyOrder(id: string, carrier: string, service: string): Promise<Order> {
    return this.request<Order>(`/orders/${id}/buy`, {
      method: 'POST',
      body: JSON.stringify({ carrier, service }),
    });
  }

  // ===========================================================================
  // Pickups
  // ===========================================================================

  async createPickup(input: PickupCreateInput): Promise<Pickup> {
    return this.request<Pickup>('/pickups', {
      method: 'POST',
      body: JSON.stringify({ pickup: input }),
    });
  }

  async getPickup(id: string): Promise<Pickup> {
    return this.request<Pickup>(`/pickups/${id}`);
  }

  async listPickups(params?: PaginationParams): Promise<PaginatedResponse<Pickup>> {
    const query = this.buildPaginationQuery(params);
    const result = await this.request<{ pickups: Pickup[]; has_more: boolean }>(
      `/pickups?${query}`
    );
    return { items: result.pickups, hasMore: result.has_more };
  }

  async buyPickup(id: string, carrier: string, service: string): Promise<Pickup> {
    return this.request<Pickup>(`/pickups/${id}/buy`, {
      method: 'POST',
      body: JSON.stringify({ carrier, service }),
    });
  }

  async cancelPickup(id: string): Promise<Pickup> {
    return this.request<Pickup>(`/pickups/${id}/cancel`, { method: 'POST' });
  }

  // ===========================================================================
  // Scan Forms
  // ===========================================================================

  async createScanForm(input: ScanFormCreateInput): Promise<ScanForm> {
    return this.request<ScanForm>('/scan_forms', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async getScanForm(id: string): Promise<ScanForm> {
    return this.request<ScanForm>(`/scan_forms/${id}`);
  }

  async listScanForms(params?: PaginationParams): Promise<PaginatedResponse<ScanForm>> {
    const query = this.buildPaginationQuery(params);
    const result = await this.request<{ scan_forms: ScanForm[]; has_more: boolean }>(
      `/scan_forms?${query}`
    );
    return { items: result.scan_forms, hasMore: result.has_more };
  }

  // ===========================================================================
  // Refunds
  // ===========================================================================

  async createRefund(input: RefundCreateInput): Promise<Refund[]> {
    return this.request<Refund[]>('/refunds', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async getRefund(id: string): Promise<Refund> {
    return this.request<Refund>(`/refunds/${id}`);
  }

  async listRefunds(params?: PaginationParams): Promise<PaginatedResponse<Refund>> {
    const query = this.buildPaginationQuery(params);
    const result = await this.request<{ refunds: Refund[]; has_more: boolean }>(
      `/refunds?${query}`
    );
    return { items: result.refunds, hasMore: result.has_more };
  }

  // ===========================================================================
  // Reports
  // ===========================================================================

  async createReport(type: ReportType, input: ReportCreateInput): Promise<Report> {
    return this.request<Report>(`/reports/${type}`, {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async getReport(id: string): Promise<Report> {
    return this.request<Report>(`/reports/${id}`);
  }

  async listReports(type: ReportType, params?: PaginationParams): Promise<PaginatedResponse<Report>> {
    const query = this.buildPaginationQuery(params);
    const result = await this.request<{ reports: Report[]; has_more: boolean }>(
      `/reports/${type}?${query}`
    );
    return { items: result.reports, hasMore: result.has_more };
  }

  // ===========================================================================
  // End Shippers
  // ===========================================================================

  async createEndShipper(input: EndShipperCreateInput): Promise<EndShipper> {
    return this.request<EndShipper>('/end_shippers', {
      method: 'POST',
      body: JSON.stringify({ end_shipper: input }),
    });
  }

  async getEndShipper(id: string): Promise<EndShipper> {
    return this.request<EndShipper>(`/end_shippers/${id}`);
  }

  async listEndShippers(params?: PaginationParams): Promise<PaginatedResponse<EndShipper>> {
    const query = this.buildPaginationQuery(params);
    const result = await this.request<{ end_shippers: EndShipper[]; has_more: boolean }>(
      `/end_shippers?${query}`
    );
    return { items: result.end_shippers, hasMore: result.has_more };
  }

  async updateEndShipper(id: string, input: EndShipperUpdateInput): Promise<EndShipper> {
    return this.request<EndShipper>(`/end_shippers/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ end_shipper: input }),
    });
  }

  // ===========================================================================
  // Events
  // ===========================================================================

  async getEvent(id: string): Promise<Event> {
    return this.request<Event>(`/events/${id}`);
  }

  async listEvents(params?: PaginationParams): Promise<PaginatedResponse<Event>> {
    const query = this.buildPaginationQuery(params);
    const result = await this.request<{ events: Event[]; has_more: boolean }>(
      `/events?${query}`
    );
    return { items: result.events, hasMore: result.has_more };
  }

  // ===========================================================================
  // Users
  // ===========================================================================

  async getUser(id?: string): Promise<User> {
    const path = id ? `/users/${id}` : '/users';
    return this.request<User>(path);
  }

  async updateUser(id: string, input: UserUpdateInput): Promise<User> {
    return this.request<User>(`/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ user: input }),
    });
  }

  // ===========================================================================
  // API Keys
  // ===========================================================================

  async listApiKeys(): Promise<{ keys: ApiKey[]; children?: Array<{ id: string; keys: ApiKey[] }> }> {
    return this.request<{ keys: ApiKey[]; children?: Array<{ id: string; keys: ApiKey[] }> }>('/api_keys');
  }

  async createApiKey(mode: 'test' | 'production'): Promise<ApiKey> {
    return this.request<ApiKey>('/api_keys', {
      method: 'POST',
      body: JSON.stringify({ api_key: { mode } }),
    });
  }

  async deleteApiKey(id: string): Promise<void> {
    await this.request<void>(`/api_keys/${id}`, { method: 'DELETE' });
  }

  async disableApiKey(id: string): Promise<ApiKey> {
    return this.request<ApiKey>(`/api_keys/${id}/disable`, { method: 'POST' });
  }

  async enableApiKey(id: string): Promise<ApiKey> {
    return this.request<ApiKey>(`/api_keys/${id}/enable`, { method: 'POST' });
  }
}

// =============================================================================
// Factory Function
// =============================================================================

/**
 * Create an EasyPost client instance with tenant-specific credentials.
 *
 * @param credentials - Tenant credentials parsed from request headers
 */
export function createEasyPostClient(credentials: TenantCredentials): EasyPostClient {
  return new EasyPostClientImpl(credentials);
}
