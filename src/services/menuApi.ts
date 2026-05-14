// src/services/menuApi.ts
import api from "./api";

export const getItems = () => api.get("/api/menu/items");
export const createItem = (data: any) => api.post("/api/menu/items", data);
export const toggleInventory = (id: string) =>
  api.patch(`/api/menu/items/${id}/toggle-inventory`);