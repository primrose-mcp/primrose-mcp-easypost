/**
 * EasyPost Entity Types
 *
 * Type definitions for EasyPost API objects.
 */

// =============================================================================
// Pagination
// =============================================================================

export interface PaginationParams {
  /** Number of items to return (max 100) */
  pageSize?: number;
  /** Cursor for items before this ID */
  beforeId?: string;
  /** Cursor for items after this ID */
  afterId?: string;
  /** Start datetime filter */
  startDatetime?: string;
  /** End datetime filter */
  endDatetime?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  hasMore: boolean;
}

// =============================================================================
// Address
// =============================================================================

export interface Address {
  id: string;
  object: 'Address';
  mode: 'test' | 'production';
  created_at: string;
  updated_at: string;
  name?: string;
  company?: string;
  street1: string;
  street2?: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone?: string;
  email?: string;
  residential?: boolean;
  carrier_facility?: string;
  federal_tax_id?: string;
  state_tax_id?: string;
  verifications?: AddressVerifications;
}

export interface AddressVerifications {
  zip4?: AddressVerificationResult;
  delivery?: AddressVerificationResult;
}

export interface AddressVerificationResult {
  success: boolean;
  errors: AddressVerificationError[];
  details?: Record<string, unknown>;
}

export interface AddressVerificationError {
  code: string;
  field: string;
  message: string;
  suggestion?: string;
}

export interface AddressCreateInput {
  name?: string;
  company?: string;
  street1: string;
  street2?: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone?: string;
  email?: string;
  residential?: boolean;
  carrier_facility?: string;
  federal_tax_id?: string;
  state_tax_id?: string;
  verify?: string[];
  verify_strict?: string[];
}

// =============================================================================
// Parcel
// =============================================================================

export interface Parcel {
  id: string;
  object: 'Parcel';
  mode: 'test' | 'production';
  created_at: string;
  updated_at: string;
  length?: number;
  width?: number;
  height?: number;
  weight: number;
  predefined_package?: string;
}

export interface ParcelCreateInput {
  length?: number;
  width?: number;
  height?: number;
  weight: number;
  predefined_package?: string;
}

// =============================================================================
// Shipment
// =============================================================================

export interface Shipment {
  id: string;
  object: 'Shipment';
  mode: 'test' | 'production';
  created_at: string;
  updated_at: string;
  reference?: string;
  to_address: Address;
  from_address: Address;
  return_address?: Address;
  parcel: Parcel;
  customs_info?: CustomsInfo;
  rates: Rate[];
  selected_rate?: Rate;
  postage_label?: PostageLabel;
  tracking_code?: string;
  status?: string;
  scan_form?: ScanForm;
  insurance?: string;
  messages?: Message[];
  options?: ShipmentOptions;
  is_return?: boolean;
  usps_zone?: number;
  tracker?: Tracker;
  fees?: Fee[];
  refund_status?: string;
  batch_id?: string;
  batch_status?: string;
  batch_message?: string;
  forms?: Form[];
}

export interface ShipmentCreateInput {
  to_address: AddressCreateInput | { id: string };
  from_address: AddressCreateInput | { id: string };
  parcel: ParcelCreateInput | { id: string };
  customs_info?: CustomsInfoCreateInput | { id: string };
  options?: ShipmentOptions;
  reference?: string;
  carrier_accounts?: string[];
  carbon_offset?: boolean;
  is_return?: boolean;
  // For one-call buy
  service?: string;
}

export interface ShipmentOptions {
  additional_handling?: boolean;
  address_validation_level?: string;
  alcohol?: boolean;
  bill_receiver_account?: string;
  bill_receiver_postal_code?: string;
  bill_third_party_account?: string;
  bill_third_party_country?: string;
  bill_third_party_postal_code?: string;
  by_drone?: boolean;
  carbon_neutral?: boolean;
  carrier_insurance_amount?: string;
  carrier_notification_email?: string;
  carrier_notification_sms?: string;
  certified_mail?: boolean;
  cod_address_id?: string;
  cod_amount?: string;
  cod_method?: string;
  commercial_invoice_format?: string;
  commercial_invoice_letterhead?: string;
  commercial_invoice_signature?: string;
  commercial_invoice_size?: string;
  cost_center?: string;
  currency?: string;
  customs_broker_address_id?: string;
  customs_include_shipping?: boolean;
  declared_value?: string;
  delivered_duty_paid?: boolean;
  delivery_confirmation?: string;
  delivery_max_datetime?: string;
  delivery_min_datetime?: string;
  dropoff_max_datetime?: string;
  dropoff_type?: string;
  dry_ice?: boolean;
  dry_ice_medical?: boolean;
  dry_ice_weight?: string;
  duty_payment?: {
    type: string;
    account?: string;
    country?: string;
    postal_code?: string;
  };
  duty_payment_account?: string;
  end_shipper_id?: string;
  endorsement?: string;
  freight_charge?: string;
  group?: string;
  handling_instructions?: string;
  hazmat?: string;
  hold_for_pickup?: boolean;
  image_format?: string;
  importer_address_id?: string;
  incoterm?: string;
  invoice_number?: string;
  label_date?: string;
  label_format?: string;
  label_size?: string;
  license_number?: string;
  machinable?: boolean;
  neutral_delivery?: boolean;
  non_contract?: boolean;
  overlabel_construct_code?: string;
  overlabel_construct_tracking_number?: string;
  parties_to_transaction_are_related?: boolean;
  payment?: {
    type: string;
    account?: string;
    country?: string;
    postal_code?: string;
  };
  peel_and_return?: boolean;
  pickup_max_datetime?: string;
  pickup_min_datetime?: string;
  po_sort?: string;
  postage_label_inline?: boolean;
  print_custom?: PrintCustom[];
  print_custom_1?: string;
  print_custom_1_barcode?: boolean;
  print_custom_1_code?: string;
  print_custom_2?: string;
  print_custom_2_barcode?: boolean;
  print_custom_2_code?: string;
  print_custom_3?: string;
  print_custom_3_barcode?: boolean;
  print_custom_3_code?: string;
  print_rate?: boolean;
  receiver_liquor_license?: string;
  registered_mail?: boolean;
  registered_mail_amount?: string;
  return_receipt?: boolean;
  return_service?: string;
  saturday_delivery?: boolean;
  settlement_method?: string;
  smartpost_hub?: string;
  smartpost_manifest?: string;
  special_rates_eligibility?: string;
  suppress_etd?: boolean;
  tax_id_expiration_date?: string;
}

export interface PrintCustom {
  name?: string;
  value?: string;
  barcode?: boolean;
}

// =============================================================================
// Rate
// =============================================================================

export interface Rate {
  id: string;
  object: 'Rate';
  mode: 'test' | 'production';
  created_at: string;
  updated_at: string;
  carrier: string;
  carrier_account_id: string;
  service: string;
  rate: string;
  currency: string;
  retail_rate?: string;
  retail_currency?: string;
  list_rate?: string;
  list_currency?: string;
  billing_type?: string;
  delivery_days?: number;
  delivery_date?: string;
  delivery_date_guaranteed?: boolean;
  est_delivery_days?: number;
  shipment_id: string;
}

export interface SmartRate extends Rate {
  time_in_transit: {
    percentile_50?: number;
    percentile_75?: number;
    percentile_85?: number;
    percentile_90?: number;
    percentile_95?: number;
    percentile_97?: number;
    percentile_99?: number;
  };
}

// =============================================================================
// Tracker
// =============================================================================

export interface Tracker {
  id: string;
  object: 'Tracker';
  mode: 'test' | 'production';
  created_at: string;
  updated_at: string;
  tracking_code: string;
  status: TrackerStatus;
  status_detail?: string;
  signed_by?: string;
  weight?: number;
  est_delivery_date?: string;
  shipment_id?: string;
  carrier: string;
  carrier_detail?: CarrierDetail;
  public_url: string;
  tracking_details: TrackingDetail[];
  fees?: Fee[];
}

export type TrackerStatus =
  | 'unknown'
  | 'pre_transit'
  | 'in_transit'
  | 'out_for_delivery'
  | 'delivered'
  | 'available_for_pickup'
  | 'return_to_sender'
  | 'failure'
  | 'cancelled'
  | 'error';

export interface CarrierDetail {
  object: 'CarrierDetail';
  service?: string;
  container_type?: string;
  est_delivery_date_local?: string;
  est_delivery_time_local?: string;
  origin_location?: string;
  origin_tracking_location?: TrackingLocation;
  destination_location?: string;
  destination_tracking_location?: TrackingLocation;
  guaranteed_delivery_date?: string;
  alternate_identifier?: string;
  initial_delivery_attempt?: string;
}

export interface TrackingDetail {
  object: 'TrackingDetail';
  datetime: string;
  message: string;
  description?: string;
  status: TrackerStatus;
  status_detail?: string;
  source: string;
  carrier_code?: string;
  tracking_location: TrackingLocation;
}

export interface TrackingLocation {
  object: 'TrackingLocation';
  city?: string;
  state?: string;
  country?: string;
  zip?: string;
}

export interface TrackerCreateInput {
  tracking_code: string;
  carrier?: string;
}

// =============================================================================
// Batch
// =============================================================================

export interface Batch {
  id: string;
  object: 'Batch';
  mode: 'test' | 'production';
  created_at: string;
  updated_at: string;
  reference?: string;
  state: BatchState;
  num_shipments: number;
  shipments: BatchShipment[];
  status?: {
    created: number;
    queued_for_purchase: number;
    creation_failed: number;
    postage_purchased: number;
    postage_purchase_failed: number;
  };
  label_url?: string;
  scan_form?: ScanForm;
  pickup?: Pickup;
}

export type BatchState =
  | 'creating'
  | 'creation_failed'
  | 'created'
  | 'purchasing'
  | 'purchase_failed'
  | 'purchased'
  | 'label_generating'
  | 'label_generated';

export interface BatchShipment {
  id: string;
  batch_status: string;
  batch_message?: string;
}

export interface BatchCreateInput {
  shipments?: Array<{ id: string } | ShipmentCreateInput>;
  reference?: string;
}

// =============================================================================
// Insurance
// =============================================================================

export interface Insurance {
  id: string;
  object: 'Insurance';
  mode: 'test' | 'production';
  created_at: string;
  updated_at: string;
  reference?: string;
  to_address?: Address;
  from_address?: Address;
  tracking_code: string;
  carrier: string;
  amount: string;
  provider?: string;
  provider_id?: string;
  shipment_id?: string;
  tracker?: Tracker;
  status: InsuranceStatus;
  messages?: string[];
  fee?: Fee;
}

export type InsuranceStatus = 'pending' | 'purchased' | 'failed' | 'cancelled';

export interface InsuranceCreateInput {
  to_address?: AddressCreateInput | { id: string };
  from_address?: AddressCreateInput | { id: string };
  tracking_code: string;
  carrier: string;
  amount: string;
  reference?: string;
}

// =============================================================================
// Customs
// =============================================================================

export interface CustomsInfo {
  id: string;
  object: 'CustomsInfo';
  created_at: string;
  updated_at: string;
  eel_pfc?: string;
  contents_type?: string;
  contents_explanation?: string;
  customs_certify?: boolean;
  customs_signer?: string;
  non_delivery_option?: string;
  restriction_type?: string;
  restriction_comments?: string;
  declaration?: string;
  customs_items: CustomsItem[];
}

export interface CustomsItem {
  id: string;
  object: 'CustomsItem';
  created_at: string;
  updated_at: string;
  description: string;
  quantity: number;
  value: string;
  weight: number;
  hs_tariff_number?: string;
  code?: string;
  origin_country?: string;
  currency?: string;
}

export interface CustomsInfoCreateInput {
  eel_pfc?: string;
  contents_type?: string;
  contents_explanation?: string;
  customs_certify?: boolean;
  customs_signer?: string;
  non_delivery_option?: string;
  restriction_type?: string;
  restriction_comments?: string;
  declaration?: string;
  customs_items: CustomsItemCreateInput[];
}

export interface CustomsItemCreateInput {
  description: string;
  quantity: number;
  value: string;
  weight: number;
  hs_tariff_number?: string;
  code?: string;
  origin_country?: string;
  currency?: string;
}

// =============================================================================
// Carrier Account
// =============================================================================

export interface CarrierAccount {
  id: string;
  object: 'CarrierAccount';
  type: string;
  clone?: boolean;
  created_at: string;
  updated_at: string;
  description?: string;
  reference?: string;
  readable: string;
  credentials?: Record<string, unknown>;
  test_credentials?: Record<string, unknown>;
  billing_type?: string;
  fields?: CarrierFields;
}

export interface CarrierFields {
  credentials?: Record<string, CarrierField>;
  test_credentials?: Record<string, CarrierField>;
  auto_link?: boolean;
  custom_workflow?: boolean;
}

export interface CarrierField {
  visibility: 'visible' | 'hidden' | 'checkbox' | 'fake';
  label?: string;
}

export interface CarrierAccountCreateInput {
  type: string;
  description?: string;
  reference?: string;
  credentials?: Record<string, unknown>;
  test_credentials?: Record<string, unknown>;
}

export interface CarrierAccountUpdateInput {
  description?: string;
  reference?: string;
  credentials?: Record<string, unknown>;
  test_credentials?: Record<string, unknown>;
}

// =============================================================================
// Webhook
// =============================================================================

export interface Webhook {
  id: string;
  object: 'Webhook';
  mode: 'test' | 'production';
  url: string;
  disabled_at?: string;
  webhook_secret?: string;
}

export interface WebhookCreateInput {
  url: string;
  webhook_secret?: string;
}

export interface WebhookUpdateInput {
  webhook_secret?: string;
}

// =============================================================================
// Order
// =============================================================================

export interface Order {
  id: string;
  object: 'Order';
  mode: 'test' | 'production';
  created_at: string;
  updated_at: string;
  reference?: string;
  to_address: Address;
  from_address: Address;
  return_address?: Address;
  buyer_address?: Address;
  shipments: Shipment[];
  rates: Rate[];
  messages?: Message[];
  is_return?: boolean;
  customs_info?: CustomsInfo;
}

export interface OrderCreateInput {
  to_address: AddressCreateInput | { id: string };
  from_address: AddressCreateInput | { id: string };
  shipments: Array<{ parcel: ParcelCreateInput | { id: string }; options?: ShipmentOptions }>;
  reference?: string;
  carrier_accounts?: string[];
  // For one-call buy
  carrier?: string;
  service?: string;
}

// =============================================================================
// Pickup
// =============================================================================

export interface Pickup {
  id: string;
  object: 'Pickup';
  mode: 'test' | 'production';
  created_at: string;
  updated_at: string;
  reference?: string;
  status: PickupStatus;
  min_datetime: string;
  max_datetime: string;
  is_account_address: boolean;
  instructions?: string;
  messages?: Message[];
  confirmation?: string;
  address: Address;
  carrier_accounts?: CarrierAccount[];
  pickup_rates: PickupRate[];
}

export type PickupStatus = 'unknown' | 'scheduled' | 'cancelled';

export interface PickupRate {
  id: string;
  object: 'PickupRate';
  mode: 'test' | 'production';
  created_at: string;
  updated_at: string;
  carrier: string;
  service: string;
  rate: string;
  currency: string;
  pickup_id: string;
}

export interface PickupCreateInput {
  address: AddressCreateInput | { id: string };
  shipment?: { id: string };
  batch?: { id: string };
  min_datetime: string;
  max_datetime: string;
  is_account_address?: boolean;
  instructions?: string;
  carrier_accounts?: string[];
}

// =============================================================================
// ScanForm (SCAN Form / Manifest)
// =============================================================================

export interface ScanForm {
  id: string;
  object: 'ScanForm';
  mode: 'test' | 'production';
  created_at: string;
  updated_at: string;
  status: string;
  message?: string;
  address: Address;
  tracking_codes: string[];
  form_url: string;
  form_file_type?: string;
  batch_id?: string;
  confirmation?: string;
}

export interface ScanFormCreateInput {
  shipments: Array<{ id: string }>;
}

// =============================================================================
// Refund
// =============================================================================

export interface Refund {
  id: string;
  object: 'Refund';
  created_at: string;
  updated_at: string;
  tracking_code: string;
  confirmation_number?: string;
  status: RefundStatus;
  carrier: string;
  shipment_id?: string;
}

export type RefundStatus = 'submitted' | 'refunded' | 'rejected';

export interface RefundCreateInput {
  carrier: string;
  tracking_codes: string[];
}

// =============================================================================
// Report
// =============================================================================

export interface Report {
  id: string;
  object: 'Report';
  mode: 'test' | 'production';
  created_at: string;
  updated_at: string;
  type: ReportType;
  status: ReportStatus;
  start_date: string;
  end_date: string;
  include_children?: boolean;
  url?: string;
  url_expires_at?: string;
  send_email?: boolean;
  columns?: string[];
}

export type ReportType =
  | 'cash_flow'
  | 'insurance'
  | 'payment_log'
  | 'refund'
  | 'shipment'
  | 'shipment_invoice'
  | 'tracker';

export type ReportStatus = 'new' | 'available' | 'failed' | 'empty';

export interface ReportCreateInput {
  start_date: string;
  end_date: string;
  include_children?: boolean;
  send_email?: boolean;
  columns?: string[];
}

// =============================================================================
// EndShipper
// =============================================================================

export interface EndShipper {
  id: string;
  object: 'EndShipper';
  mode: 'test' | 'production';
  created_at: string;
  updated_at: string;
  name?: string;
  company?: string;
  street1: string;
  street2?: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone: string;
  email: string;
}

export interface EndShipperCreateInput {
  name?: string;
  company?: string;
  street1: string;
  street2?: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone: string;
  email: string;
}

export interface EndShipperUpdateInput {
  name?: string;
  company?: string;
  street1?: string;
  street2?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  phone?: string;
  email?: string;
}

// =============================================================================
// Event
// =============================================================================

export interface Event {
  id: string;
  object: 'Event';
  mode: 'test' | 'production';
  created_at: string;
  updated_at: string;
  description: string;
  previous_attributes?: Record<string, unknown>;
  result?: Record<string, unknown>;
  status: string;
  pending_urls?: string[];
  completed_urls?: string[];
  user_id?: string;
}

// =============================================================================
// User
// =============================================================================

export interface User {
  id: string;
  object: 'User';
  parent_id?: string;
  name: string;
  email: string;
  phone_number?: string;
  balance?: string;
  recharge_amount?: string;
  secondary_recharge_amount?: string;
  recharge_threshold?: string;
  cc_fee_rate?: string;
  insurance_fee_rate?: string;
  insurance_fee_minimum?: string;
  children?: User[];
  api_keys?: ApiKey[];
}

export interface UserUpdateInput {
  name?: string;
  phone_number?: string;
  recharge_amount?: string;
  secondary_recharge_amount?: string;
  recharge_threshold?: string;
  password?: string;
  password_confirmation?: string;
  current_password?: string;
}

// =============================================================================
// API Key
// =============================================================================

export interface ApiKey {
  id: string;
  object: 'ApiKey';
  mode: 'test' | 'production';
  created_at: string;
  key?: string;
}

// =============================================================================
// Fee
// =============================================================================

export interface Fee {
  object: 'Fee';
  type: string;
  amount: string;
  charged: boolean;
  refunded: boolean;
}

// =============================================================================
// Postage Label
// =============================================================================

export interface PostageLabel {
  object: 'PostageLabel';
  id: string;
  created_at: string;
  updated_at: string;
  integrated_form?: string;
  label_date?: string;
  label_epl2_url?: string;
  label_file?: string;
  label_file_type?: string;
  label_pdf_url?: string;
  label_resolution?: number;
  label_size?: string;
  label_type?: string;
  label_url?: string;
  label_zpl_url?: string;
}

// =============================================================================
// Form
// =============================================================================

export interface Form {
  id: string;
  object: 'Form';
  mode: 'test' | 'production';
  form_type: string;
  form_url: string;
  submitted_electronically?: boolean;
}

// =============================================================================
// Message
// =============================================================================

export interface Message {
  carrier: string;
  carrier_account_id: string;
  type: string;
  message: string;
}

// =============================================================================
// Carrier Metadata
// =============================================================================

export interface CarrierMetadata {
  name: string;
  human_readable: string;
  service_levels?: ServiceLevel[];
  predefined_packages?: PredefinedPackage[];
  supported_features?: SupportedFeature[];
  shipment_options?: ShipmentOption[];
}

export interface ServiceLevel {
  name: string;
  carrier: string;
  dimensions?: string[];
  max_weight?: number;
  human_readable?: string;
  description?: string;
}

export interface PredefinedPackage {
  name: string;
  carrier: string;
  dimensions?: string[];
  max_weight?: number;
  human_readable?: string;
  description?: string;
}

export interface SupportedFeature {
  name: string;
  carrier: string;
  description?: string;
  supported?: boolean;
}

export interface ShipmentOption {
  name: string;
  carrier: string;
  deprecated?: boolean;
  description?: string;
  type?: string;
}
