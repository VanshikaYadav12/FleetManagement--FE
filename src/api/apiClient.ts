import axios from 'axios';

import type {
    AxiosError,
    AxiosRequestConfig,
    InternalAxiosRequestConfig,
} from 'axios';

// -----------------------------------
// Axios Instance
// -----------------------------------
export const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000',
    headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'ngrok-skip-browser-warning': 'true',
    },
});

console.log("Base URL: ", import.meta.env.VITE_API_BASE_URL)

// -----------------------------------
// Custom Request Config
// -----------------------------------
interface CustomAxiosRequestConfig extends AxiosRequestConfig {
    _retry?: boolean;
}

// -----------------------------------
// Request Interceptor
// -----------------------------------
apiClient.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const accessToken = localStorage.getItem('access_token');

        if (accessToken) {
            config.headers.Authorization = `Bearer ${accessToken}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// -----------------------------------
// Refresh Token API
// -----------------------------------
const refreshAccessToken = async (): Promise<string> => {
    const refreshToken = localStorage.getItem('refresh_token');

    if (!refreshToken) {
        throw new Error('Refresh token not found');
    }

    const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/auth/refresh-token`,
        {
            refresh_token: refreshToken,
        }
    );

    const { access_token, refresh_token } = response.data;

    // Store updated tokens
    localStorage.setItem('access_token', access_token);

    if (refresh_token) {
        localStorage.setItem('refresh_token', refresh_token);
    }

    return access_token;
};

// -----------------------------------
// Response Interceptor
// -----------------------------------
apiClient.interceptors.response.use(
    (response) => response,

    async (error: AxiosError) => {
        const originalRequest = error.config as CustomAxiosRequestConfig;

        // Handle Unauthorized Error
        if (
            error.response?.status === 401 &&
            originalRequest &&
            !originalRequest._retry
        ) {
            originalRequest._retry = true;

            try {
                // Get new access token
                const newAccessToken = await refreshAccessToken();

                // Update authorization header
                originalRequest.headers = {
                    ...originalRequest.headers,
                    Authorization: `Bearer ${newAccessToken}`,
                };

                // Retry original API call
                return apiClient(originalRequest);

            } catch (refreshError) {
                console.error('Refresh token failed:', refreshError);

                // Clear auth data
                localStorage.removeItem('access_token');
                localStorage.removeItem('refresh_token');

                // Redirect to homepage
                window.location.href = '/';

                return Promise.reject(refreshError);
            }
        }

        console.error(
            'API Error:',
            error.response?.data || error.message
        );

        return Promise.reject(error);
    }
);

