import axios from "axios";

export const url = "https://quick-chat-app-rql3.onrender.com";

export const axiosInstance = axios.create({
  baseURL: url,
});

// Attach token dynamically before every request
axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
