import axios from "axios";

const API = axios.create({
    baseURL:
        import.meta.env.VITE_API_URL ||
        "http://localhost:5000/api"
});

// Request Interceptor
API.interceptors.request.use((config) => {

    const token = localStorage.getItem("token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

// Response Interceptor
API.interceptors.response.use(

    response => response,

    error => {

        const status = error.response?.status;

        const url = error.config?.url || "";

        const isAuthRequest =
            url.includes("/auth/login") ||
            url.includes("/auth/register");

        if (
            status === 401 &&
            !isAuthRequest &&
            localStorage.getItem("token")
        ) {

            localStorage.removeItem("token");
            localStorage.removeItem("user");

            window.location.replace("/login");
        }

        return Promise.reject(error);
    }
);

export default API;