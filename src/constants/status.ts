import type { ShipmentStatus } from "@/types/shipment";

export interface StatusBadgeConfig {
  label: ShipmentStatus;
  badgeClass: string;
  dotClass: string;
}

export const SHIPMENT_STATUS_CONFIG: Record<ShipmentStatus, StatusBadgeConfig> = {
  "AWB Created": {
    label: "AWB Created",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    dotClass: "bg-slate-500",
  },
  "Picked Up": {
    label: "Picked Up",
    badgeClass: "bg-green-50 text-green-700 border-green-200",
    dotClass: "bg-green-600",
  },
  Manifested: {
    label: "Manifested",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
    dotClass: "bg-blue-600",
  },
  "Received at Destination": {
    label: "Received at Destination",
    badgeClass: "bg-orange-50 text-orange-700 border-orange-200",
    dotClass: "bg-orange-500",
  },
  Delivered: {
    label: "Delivered",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dotClass: "bg-emerald-600",
  },
};