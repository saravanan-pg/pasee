// src/services/orderApi.ts
import api from "./api";

export const getOrders = () => api.get("/api/orders");
export const createOrder = (data: any) => api.post("/api/orders", data);
export const completeOrder = (id: string) =>
  api.post(`/api/orders/${id}/complete`);