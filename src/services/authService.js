import { api, setAccessToken, getAccessToken, refreshAccessToken } from "./api";

export const registerUser = async (userData) => {
  const { data } = await api.post("/auth/register", userData);

  setAccessToken(data.accessToken ?? data.token);

  return data;
};

export const loginUser = async (credentials) => {
  const { data } = await api.post("/auth/login", credentials);

  setAccessToken(data.accessToken ?? data.token);

  return data;
};

export const getCurrentUser = async () => {
  const { data } = await api.get("/auth/me");

  return data.user;
};

export const restoreSession = async () => {
  if (!getAccessToken()) {
    await refreshAccessToken();
  }

  const user = await getCurrentUser();

  if (!user) {
    throw new Error("Unable to retrieve authenticated user.");
  }

  return user;
};

export const logoutUser = async () => {
  try {
    await api.post("/auth/logout");
  } finally {
    setAccessToken(null);
  }
};
