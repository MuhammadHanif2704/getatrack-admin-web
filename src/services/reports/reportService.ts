import { apiClient } from "@/services/api/client";
import type { ShipmentReportResponse } from "@/types/report";

export interface ReportFilterParams {
  page?: number;
  per_page?: number;
  date_from?: string;
  date_to?: string;
  status?: string;
  service_type?: string;
  courier_id?: string | number;
}

export async function fetchShipmentReport(
  params: ReportFilterParams,
): Promise<ShipmentReportResponse> {
  const response = await apiClient.get<ShipmentReportResponse>(
    "/admin/reports",
    { params },
  );
  return response.data;
}

export async function downloadShipmentReportCsv(
  params: Omit<ReportFilterParams, "page" | "per_page">,
): Promise<void> {
  const response = await apiClient.get("/admin/reports/export", {
    params,
    responseType: "blob",
  });

  const blob = new Blob([response.data], { type: "text/csv;charset=utf-8;" });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  const timestamp = new Date().toISOString().slice(0, 10);

  link.href = url;
  link.setAttribute("download", `laporan-pengiriman-getatrack-${timestamp}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}