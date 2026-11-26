import type { ServiceType, ShipmentStatus } from "@/types/shipment";

export interface DashboardKpis {
  total_shipments: number;
  awb_created: number;
  picked_up: number;
  manifested: number;
  received_at_destination: number;
  delivered: number;
  total_couriers: number;
  active_couriers: number;
  unassigned_shipments: number;
}

export interface ShipmentStatisticItem {
  date: string;
  label: string;
  created: number;
  delivered: number;
}

export interface StatusDistributionItem {
  status: ShipmentStatus;
  count: number;
}

export interface UnassignedShipmentItem {
  id: number;
  awb_number: string;
  sender_name: string;
  recipient_name: string;
  destination_address: string;
  service_type: ServiceType;
  status: ShipmentStatus;
  created_at: string;
}

export interface RecentShipmentItem {
  id: number;
  awb_number: string;
  courier_id: number | null;
  sender_name: string;
  recipient_name: string;
  destination_address: string;
  service_type: ServiceType;
  weight_kg: string | number;
  status: ShipmentStatus;
  created_at: string;
  courier?: {
    id: number;
    name: string;
    courier_code: string | null;
  } | null;
}

export interface RecentTrackingActivityItem {
  id: number;
  shipment_id: number;
  status: ShipmentStatus;
  location: string | null;
  description: string | null;
  created_at: string;
  shipment?: {
    id: number;
    awb_number: string;
    recipient_name: string;
  } | null;
  updater?: {
    id: number;
    name: string;
    role: string;
  } | null;
}

export interface DashboardOverviewData {
  kpis: DashboardKpis;
  shipment_statistics: ShipmentStatisticItem[];
  status_distribution: StatusDistributionItem[];
  unassigned_shipments: UnassignedShipmentItem[];
  recent_shipments: RecentShipmentItem[];
  recent_tracking_activities: RecentTrackingActivityItem[];
}

export interface DashboardOverviewResponse {
  success: boolean;
  data: DashboardOverviewData;
}