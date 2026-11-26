import type { PaginationMeta } from "./operational";

export interface ReportSummary {
  total_shipments: number;
  delivered_shipments: number;
  in_progress_shipments: number;
  pending_pickup_shipments: number;
  total_weight_kg: number;
  delivery_rate: number;
}

export interface ServiceBreakdownItem {
  service_type: string;
  label: string;
  total: number;
  total_weight_kg: number;
  percentage: number;
}

export interface CourierBreakdownItem {
  courier_id: number;
  courier_name: string;
  courier_code?: string | null;
  vehicle_info?: string;
  total_shipments: number;
  delivered_count: number;
  active_count: number;
  total_weight_kg: number;
  success_rate: number;
}

export interface ReportShipmentRow {
  id: number;
  awb_number: string;
  sender_name: string;
  sender_phone: string;
  recipient_name: string;
  recipient_phone: string;
  destination_address: string;
  item_description?: string | null;
  shipment_type: string;
  service_type: string;
  service_type_label: string;
  weight_kg: number;
  status: string;
  status_label: string;
  courier?: {
    id: number;
    name: string;
    courier_code?: string | null;
  } | null;
  created_at: string;
  delivered_at?: string | null;
}

export interface ShipmentReportResponse {
  status: string;
  message?: string;
  data: {
    summary: ReportSummary;
    service_breakdown: ServiceBreakdownItem[];
    courier_breakdown: CourierBreakdownItem[];
    shipments: ReportShipmentRow[];
  };
  meta: PaginationMeta;
}