// src/services/inventoryApi.ts
import api from "./api";

export const getStock = () => api.get("/api/inventory/");
export const getLowStock = () => api.get("/api/inventory/low-stock");
export const adjustStock = (id: string, data: any) =>
  api.patch(`/api/inventory/items/${id}/stock`, data);