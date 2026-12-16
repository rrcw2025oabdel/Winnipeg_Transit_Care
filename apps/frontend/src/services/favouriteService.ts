import { authenticatedFetch } from "../config/session";

const API_URL =
  `${import.meta.env.VITE_API_BASE_URL}/api/v1/favourites`;

export const favouriteService = {
  async getAll(): Promise<number[]> {
    const response = await authenticatedFetch(API_URL);

    if (!response.ok) {
      throw new Error("Unable to load favourites.");
    }

    return response.json();
  },

  async add(routeId: number): Promise<void> {
    const response = await authenticatedFetch(
      `${API_URL}/${routeId}`,
      { method: "POST" }
    );

    if (!response.ok) {
      throw new Error("Unable to add favourite.");
    }
  },

  async remove(routeId: number): Promise<void> {
    const response = await authenticatedFetch(
      `${API_URL}/${routeId}`,
      { method: "DELETE" }
    );

    if (!response.ok) {
      throw new Error("Unable to remove favourite.");
    }
  },
};