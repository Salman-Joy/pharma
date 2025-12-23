import axios, { AxiosInstance } from "axios";
import { API_BASE_URL } from "@/utils/constants";

// Define a standard response type for all API responses
export interface ApiResponse<T> {
  data: T;
  status: number;
  statusText: string;
}

// Custom error class to handle API errors
export class ApiError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.name = "ApiError";
  }
}

// Create the API instance with base configuration
export const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: { "Content-Type": "application/json" },
  withCredentials: true, // Important for cookie-based authentication
});

// Add request interceptor to handle token-based authentication
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token"); // Retrieve token from localStorage
  if (token) {
    config.headers.Authorization = `Bearer ${token}`; // Add token to request headers
  }
  return config;
});

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      throw new ApiError(error.response.data.message, error.response.status);
    }
    throw new ApiError(error.message, 500); // Fallback for network errors
  }
);

export default api;