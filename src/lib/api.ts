import axios from "axios";
import { isLocalMode, localAxiosAdapter } from "./local-mode";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  ...(isLocalMode ? { adapter: localAxiosAdapter } : {}),
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor para adicionar o token automaticamente
api.interceptors.request.use(
  (config) => {
    // Evita erro de execução no Next.js durante SSR
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
