export type ShipmentStatus =
  | "AWB Created"
  | "Picked Up"
  | "Manifested"
  | "Received at Destination"
  | "Delivered";

export type ServiceType = "Regular" | "Express" | "Same Day" | string;