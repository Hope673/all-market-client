import { api } from "./api";
export const getAdminAnalytics = async () => {
  const response = await api.get("/admin/analytics");

  return response.data;
};

export const getUsers = async (params = {}) => {
  const { data } = await api.get("/admin/users", {
    params,
  });

  return data;
};

export const getAdminProducts = async (params = {}) => {
  const { data } = await api.get("/admin/products", {
    params,
  });

  return data;
};

export const suspendUser = async (userId, reason) => {
  const { data } = await api.patch(`/admin/users/${userId}/suspend`, {
    reason,
  });

  return data;
};

export const reactivateUser = async (userId) => {
  const { data } = await api.patch(`/admin/users/${userId}/reactivate`);

  return data;
};

export const approveProduct = async (id, expectedUpdatedAt) => {
  const { data } = await api.patch(`/admin/products/${id}/approve`, {
    expectedUpdatedAt,
  });

  return data;
};

export const rejectProduct = async (id, reason, expectedUpdatedAt) => {
  const { data } = await api.patch(`/admin/products/${id}/reject`, {
    reason,
    expectedUpdatedAt,
  });

  return data;
};

export const suspendProduct = async (id, reason, expectedUpdatedAt) => {
  const { data } = await api.patch(`/admin/products/${id}/suspend`, {
    reason,
    expectedUpdatedAt,
  });

  return data;
};
