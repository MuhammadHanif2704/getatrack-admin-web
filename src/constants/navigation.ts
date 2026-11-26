import type { Component } from "vue";
import {
  BarChart3,
  ClipboardList,
  Database,
  LayoutGrid,
  Package,
  Route,
  Truck,
} from "lucide-vue-next";

export interface NavChildItem {
  title: string;
  to: string;
}

export interface NavItem {
  title: string;
  to?: string;
  icon: Component;
  children?: NavChildItem[];
}

export const ADMIN_NAVIGATION: NavItem[] = [
  {
    title: "Dashboard",
    to: "/dashboard",
    icon: LayoutGrid,
  },
  {
    title: "Shipments",
    to: "/shipments",
    icon: Package,
  },
  {
    title: "Manifests",
    to: "/manifests",
    icon: ClipboardList,
  },
  {
    title: "Couriers",
    to: "/couriers",
    icon: Truck,
  },
  {
    title: "Tracking",
    to: "/tracking",
    icon: Route,
  },
  {
    title: "Master Data",
    icon: Database,
    children: [
      { title: "Data Kontak", to: "/master-data/contacts" },
      { title: "Data Kota", to: "/master-data/cities" },
      { title: "Data Negara", to: "/master-data/countries" },
      { title: "Kategori Kontak", to: "/master-data/contact-categories" },
      { title: "Jenis Layanan", to: "/master-data/service-types" },
      { title: "Jenis Pengiriman", to: "/master-data/shipment-types" },
      { title: "Area Layanan", to: "/master-data/service-areas" },
    ],
  },
  {
    title: "Reports",
    to: "/reports",
    icon: BarChart3,
  },
];