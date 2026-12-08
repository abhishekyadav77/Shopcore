import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true, // sends the httpOnly JWT cookie set by the backend
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const response = error.response;
    const { message, errors } = response?.data || {};
    const requestError = new Error(message || "Something went wrong. Please try again.");
    if (response?.status === 400 && message === "Validation failed" && Array.isArray(errors)) {
      requestError.validationErrors = errors.filter((detail) => typeof detail === "string" && detail.trim());
    }
    return Promise.reject(requestError);
  }
);

export default api;
