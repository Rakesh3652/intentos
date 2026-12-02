import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080",
});

export const getUsers = () => api.get("/api/users").then((r) => r.data);

export const getProducts = (params = {}) =>
  api.get("/api/products", { params }).then((r) => r.data);

export const compareProducts = (ids) =>
  api.get("/api/products/compare", { params: { ids: ids.join(",") } }).then((r) => r.data);

export const getOrders = (status) =>
  api.get("/api/orders", { params: status ? { status } : {} }).then((r) => r.data);

export const getOrder = (orderNumber) =>
  api.get(`/api/orders/${orderNumber}`).then((r) => r.data);

export const getPayments = (status) =>
  api.get("/api/payments", { params: status ? { status } : {} }).then((r) => r.data);

export const investigatePayment = (orderNumber) =>
  api.get(`/api/payments/order/${orderNumber}/investigate`).then((r) => r.data);

export const getLastMonthReport = () =>
  api.get("/api/reports/last-month").then((r) => r.data);

export const getReport = (from, to) =>
  api.get("/api/reports", { params: { from, to } }).then((r) => r.data);

export const runIntent = (text, userEmail) =>
  api.post("/api/intent", { text, userEmail }).then((r) => r.data);

export const getHistory = () =>
  api.get("/api/intent/history").then((r) => r.data);

export const getPaymentByOrder = (orderNumber) =>
  api.get(`/api/payments/order/${orderNumber}`).then((r) => r.data);