export type MasterResourceKey =
  | "countries"
  | "cities"
  | "contact-categories"
  | "contacts"
  | "service-types"
  | "shipment-types"
  | "service-areas";

export interface CountryItem {
  id: number;
  code: string;
  name: string;
  is_active: boolean;
  created_at?: string;
}

export interface CityItem {
  id: number;
  country_id: number | null;
  code: string;
  name: string;
  province: string | null;
  is_active: boolean;
  country?: CountryItem | null;
}

export interface ContactCategoryItem {
  id: number;
  code: string;
  name: string;
  description: string | null;
  is_active: boolean;
}

export interface ContactItem {
  id: number;
  contact_category_id: number | null;
  city_id: number | null;
  code: string;
  name: string;
  company_name: string | null;
  phone: string;
  email: string | null;
  address: string;
  postal_code: string | null;
  is_active: boolean;
  category?: ContactCategoryItem | null;
  city?: CityItem | null;
}

export interface ServiceTypeMasterItem {
  id: number;
  code: string;
  name: string;
  sla_days: string | null;
  base_rate: number;
  description: string | null;
  is_active: boolean;
}

export interface ShipmentTypeItem {
  id: number;
  code: string;
  name: string;
  handling_note: string | null;
  is_active: boolean;
}

export interface ServiceAreaItem {
  id: number;
  city_id: number | null;
  code: string;
  name: string;
  hub_name: string;
  coverage_districts: string | null;
  is_active: boolean;
  city?: CityItem | null;
}