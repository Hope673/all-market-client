import { api } from "./api";

export const createShop = async (shopData) => {
  const { data } = await api.post("/shops", shopData);
  return data;
};

export const getMyShop = async () => {
  const { data } = await api.get("/shops/my-shop");
  return data.shop;
};

export const updateMyShop = async (shopData) => {
  const { data } = await api.patch("/shops/my-shop", shopData);
  return data.shop;
};

export const getPublicShop = async (slug) => {
  const response = await api.get(`/shops/public/${slug}`);
  return response.data;
};
