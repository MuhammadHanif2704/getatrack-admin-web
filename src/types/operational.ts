import type { ContactItem, ShipmentTypeItem } from "./masterData";

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number | null;
  to: number | null;
}

export interface PaginatedResponse<T> {
  status?: string;
  message?: string;
  data: T[];
  meta: PaginationMeta;
}

export interface CourierSummary {
  id: number;
  name: string;
  courier_code?: string | null;
  phone?: string | null;
  vehicle_type?: string | null;
  plate_number?: string | null;
}

export interface TrackingLogItem {
  id: number;
  status: string;
  status_label?: string;
  description: string;
  location?: string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
  created_at: string;
  updater?: {
    id: number;
    name: string;
    role?: string;
  } | null;
  shipment?: {
    id: number;
    awb_number: string;
    recipient_name?: string;
    destination_address?: string;
    status?: string;
  } | null;
}

export interface PodItem {
  id: number;
  recipient_name: string;
  recipient_relation?: string | null;
  notes?: string | null;
  photo_url?: string | string[] | null;
  photo_urls?: string[];
  photo_path?: string | string[] | null;
  photos?: Array<string | Record<string, unknown>>;
  signature_url?: string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
  delivered_at?: string | null;
  created_at?: string;
}

export interface ManifestSummary {
  id: number;
  manifest_number: string;
  origin_hub: string;
  destination_hub: string;
  manifest_date: string;
  status: string;
  pivot?: {
    scanned_at?: string | null;
  };
}

export interface ShipmentItem {
  id: number;
  awb_number: string;
  sender_name: string;
  sender_phone: string;
  origin_address: string;
  recipient_name: string;
  recipient_phone: string;
  destination_address: string;
  item_description?: string | null;
  shipment_type?: string | null;
  service_type: string;
  service_type_label?: string;
  service_label?: string;
  weight_kg: number | string;
  status: string;
  status_label?: string;
  created_at: string;
  updated_at?: string;
  courier?: CourierSummary | null;
  manifests?: ManifestSummary[];
  tracking_logs?: TrackingLogItem[];
  proof_of_delivery?: PodItem | null;
}

export interface ShipmentFormOptions {
  couriers: CourierSummary[];
  service_types: Array<{
    value: string;
    label: string;
  }>;
  shipment_types?: ShipmentTypeItem[];
  contacts?: ContactItem[];
}

export interface CreateShipmentPayload {
  awb_number?: string;
  courier_id?: number | null;
  sender_name: string;
  sender_phone: string;
  origin_address: string;
  recipient_name: string;
  recipient_phone: string;
  destination_address: string;
  item_description?: string;
  shipment_type?: string;
  service_type: string;
  weight_kg: number;
}

export type ShipmentFormPayload = CreateShipmentPayload;

export interface ManifestDetailItem {
  id: number;
  shipment_id: number;
  scanned_at: string | null;
  shipment: ShipmentItem;
}

export interface ManifestItem {
  id: number;
  manifest_number: string;
  courier_id?: number | null;
  origin_hub: string;
  destination_hub: string;
  manifest_date: string;
  status: string;
  notes?: string | null;
  total_shipments: number;
  scanned_shipments: number;
  courier?: CourierSummary | null;
  details?: ManifestDetailItem[];
  shipments?: ShipmentItem[];
  created_at?: string;
}

export interface CreateManifestPayload {
  manifest_number?: string;
  courier_id: number;
  origin_hub: string;
  destination_hub: string;
  manifest_date: string;
  notes?: string;
  shipment_ids: number[];
}

export interface CourierItem {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  courier_code?: string | null;
  vehicle_type?: string | null;
  plate_number?: string | null;
  is_active: boolean;
  total_shipments?: number;
  shipments_count?: number;
  delivered_shipments?: number;
  delivered_shipments_count?: number;
  active_shipments?: number;
  success_rate?: number;
  created_at?: string;
}

export interface CreateCourierPayload {
  name: string;
  email: string;
  password: string;
  phone?: string;
  courier_code?: string;
  vehicle_type?: string;
  plate_number?: string;
  is_active: boolean;
}

export interface UpdateCourierPayload {
  name: string;
  email: string;
  password?: string;
  phone?: string;
  courier_code?: string;
  vehicle_type?: string;
  plate_number?: string;
  is_active: boolean;
}

export type CourierFormPayload = UpdateCourierPayload;

export interface CourierDetailData extends Partial<CourierItem> {
  courier: CourierItem;
  performance: {
    total_shipments: number;
    delivered_shipments: number;
    active_shipments: number;
    success_rate: number;
  };
  assignments?: ShipmentItem[];
  shipments?: ShipmentItem[];
  recent_shipments?: ShipmentItem[];
  manifests?: ManifestItem[];
  stats?: {
    total_shipments?: number;
    delivered_shipments?: number;
    active_shipments?: number;
    success_rate?: number;
  };
}

export interface GlobalTrackingItem extends TrackingLogItem {
  shipment?: {
    id: number;
    awb_number: string;
    recipient_name: string;
    destination_address: string;
    status: string;
  } | null;
}