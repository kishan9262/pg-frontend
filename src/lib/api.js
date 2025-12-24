import axios from 'axios';

// Create axios instance
const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
    // withCredentials: true, // Removed, using Bearer token
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor
api.interceptors.request.use(
    (config) => {
        // Attach token if exists
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor
api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        // Handle errors globally
        if (error.response) {
            // Server responded with error
            const message = error.response.data?.error || error.response.data?.message || 'An error occurred';

            // Handle 401 unauthorized globally
            if (error.response.status === 401 && !error.config?.skipAuthRedirect) {
                // Redirect to login on auth failure
                if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
                    window.location.href = '/login';
                }
            }

            error.message = message;
        } else if (error.request) {
            // Request made but no response
            error.message = 'Network error. Please check your connection.';
        } else {
            // Something else happened
            error.message = error.message || 'An unexpected error occurred';
        }

        return Promise.reject(error);
    }
);

export default api;
