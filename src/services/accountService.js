import { api } from "./api";

export const getAccount = async () => {
  const { data } = await api.get("/account");

  return data;
};

export const updateProfile = async (profileData) => {
  const { data } = await api.patch("/account/profile", profileData);

  return data;
};

export const changePassword = async (passwordData) => {
  const { data } = await api.patch("/account/password", passwordData);

  return data;
};
