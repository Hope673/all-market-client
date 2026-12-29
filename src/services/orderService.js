import { api } from "./api";

export const getBuyerOrders = async (params = {}) => {
  const { data } = await api.get("/orders/my-orders", { params });
  return data;
};

export const confirmOrderDelivery = async (orderId) => {
  const { data } = await api.patch(`/orders/${orderId}/confirm`);
  return data;
};

export const reportOrderIssue = async (orderId, reason) => {
  const { data } = await api.patch(`/orders/${orderId}/dispute`, {
    reason,
  });
  return data;
};
export const checkout = async (deliveryOptions, idempotencyKey) => {
  const { data } = await api.post(
    "/orders/checkout",
    {
      deliveryOptions,
      paymentMethod: "cash_on_delivery",
    },
    {
      headers: {
        "Idempotency-Key": idempotencyKey,
      },
    },
  );

  return data;
};
