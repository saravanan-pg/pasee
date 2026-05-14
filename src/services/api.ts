import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

// Add API Key (if required)
api.interceptors.request.use((config) => {
  const apiKey = import.meta.env.VITE_API_KEY;

  if (apiKey) {
    // Try one of these depending on backend
    config.headers["x-api-key"] = apiKey;
    // OR
    // config.headers.Authorization = `Bearer ${apiKey}`;
  }

  return config;
});

export default api;