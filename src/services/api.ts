import axios from "axios";
import * as SecureStore from "expo-secure-store";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

if (!API_URL) {
  throw new Error("EXPO_PUBLIC_API_URL is not configured.");
}

const api = axios.create({
  baseURL: API_URL.replace(/\/$/, ""),
  timeout: 60000,
  headers: {
    Accept: "application/json",
  },
});

// Attach JWT to outgoing requests
api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;
