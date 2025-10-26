import axios, { AxiosError } from "axios";

// Custom error interface
interface ApiError extends Error {
  response?: any;
  status?: number;
}

// Response data interface
interface ErrorResponseData {
  message?: string;
  success?: boolean;
}

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle common errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error: AxiosError) => {
    console.error("API Error:", error);
    
    if (error.response?.status === 401) {
      // Token expired or invalid - only log out for actual authentication errors
      // Don't log out for 401 errors that are expected (like accessing wrong endpoint)
      const isAuthEndpoint = error.config?.url?.includes('/auth');
      if (isAuthEndpoint || window.location.pathname === "/login") {
        localStorage.removeItem("token");
        if (window.location.pathname !== "/login") {
          window.location.href = "/login";
        }
      }
    }
    
    // Ensure we always reject with a proper error object
    const responseData = error.response?.data as ErrorResponseData;
    const errorMessage = responseData?.message || error.message || "Network error";
    const enhancedError: ApiError = new Error(errorMessage);
    enhancedError.response = error.response;
    enhancedError.status = error.response?.status;
    
    return Promise.reject(enhancedError);
  }
);

export default api;




