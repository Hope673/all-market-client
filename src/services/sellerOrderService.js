import { api } from "./api";

// GET SELLER ORDERS
export const getSellerOrders = async (params = {}) => {
  const { data } = await api.get("/seller/orders", {
    params,
  });

  return data;
};

// UPDATE ORDER STATUS
export const updateSellerOrderStatus = async (
  orderId,
  status,
  rejectionReason = "",
) => {
  const { data } = await api.patch(`/seller/orders/${orderId}/status`, {
    status,
    rejectionReason,
  });

  return data;
};
