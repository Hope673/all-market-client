import { api } from "./api";

export const joinPaymentWaitlist = async (email) => {
  const { data } = await api.post("/payments/waitlist", {
    email,
  });

  return data;
};
