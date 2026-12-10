import axios from "axios";

// URL da API configurável por variável de ambiente (frontend/.env -> VITE_API_URL)
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
});

// Envia o token JWT em todas as requisições
api.interceptors.request.use((config) => {
    const token = sessionStorage.getItem("authToken");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Token expirado/inválido: limpa a sessão local
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            sessionStorage.removeItem("authToken");
            sessionStorage.removeItem("userType");
            sessionStorage.removeItem("userId");
        }
        return Promise.reject(error);
    }
);

export default api;
