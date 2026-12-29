import { api } from "./api";

export const getProductReviews = async (productId, page = 1) => {
  const { data } = await api.get(`/reviews/product/${productId}`, {
    params: { page },
  });

  return data;
};

export const createReview = async (reviewData) => {
  const { data } = await api.post("/reviews", reviewData);

  return data;
};

export const updateReview = async (reviewId, reviewData) => {
  const { data } = await api.patch(`/reviews/${reviewId}`, reviewData);

  return data;
};

export const deleteReview = async (reviewId) => {
  const { data } = await api.delete(`/reviews/${reviewId}`);

  return data;
};

export const getMyReviews = async () => {
  const { data } = await api.get("/reviews/my-reviews");

  return data;
};
