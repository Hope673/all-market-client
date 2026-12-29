import { api } from "./api";

export const getSellerAnalytics = async () => {
  const { data } = await api.get("/seller/analytics");

  return data;
};
