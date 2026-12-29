import { api } from "./api";

export const getAdminOrders = async (params = {}) => {
  const { data } = await api.get("/admin/orders", { params });
  return data;
};

export const getAdminOrderStats = async () => {
  const { data } = await api.get("/admin/orders/stats");
  return data;
};

export const getAdminOrderById = async (orderId) => {
  const { data } = await api.get(`/admin/orders/${orderId}`);
  return data;
};

export const resolveOrderDispute = async (orderId, outcome, note) => {
  const { data } = await api.patch(`/admin/orders/${orderId}/resolve-dispute`, {
    outcome,
    note,
  });

  return data;
};
