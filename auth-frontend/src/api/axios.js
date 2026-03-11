import axios from "axios";

/**
 * PRODUCTION-READY Axios Configuration
 * 
 * Security Features:
 * 1. withCredentials: true - Enables HTTPOnly cookies
 * 2. Refresh token stored in HTTPOnly cookie (XSS-protected)
 * 3. Access token in localStorage (short-lived, acceptable risk)
 * 4. Automatic token refresh with cookie rotation
 */
const api = axios.create({
  baseURL: "http://localhost:8081/api",
  withCredentials: true // CRITICAL: Enables HTTPOnly cookies
});

// Attach access token and client ID to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accessToken");
    const clientId = localStorage.getItem("clientId");
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Add X-Client-ID header if available
    if (clientId) {
      config.headers['X-Client-ID'] = clientId;
    }
    
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle expired access token
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Prevent infinite loop
    if (
      error.response?.status === 401 &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      try {
        const clientId = localStorage.getItem("clientId");

        // 🔒 PRODUCTION-READY: Refresh token is sent via HTTPOnly cookie
        // No need to include it in request body - browser sends it automatically
        const res = await axios.post(
          "http://localhost:8081/api/auth/refresh",
          {}, // Empty body - refresh token is in cookie
          {
            withCredentials: true, // CRITICAL: Send HTTPOnly cookies
            headers: {
              'X-Client-ID': clientId
            }
          }
        );

        const newAccessToken = res.data.accessToken;

        // Save new access token (short-lived, safe in localStorage)
        localStorage.setItem("accessToken", newAccessToken);

        // Retry original request
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        if (clientId) {
          originalRequest.headers['X-Client-ID'] = clientId;
        }

        return api(originalRequest);
      } catch (refreshError) {
        // Refresh token expired → logout
        // Clear localStorage (cookies cleared on server-side)
        localStorage.clear();
        window.location.href = "/";
      }
    }

    return Promise.reject(error);
  }
);

export default api;
