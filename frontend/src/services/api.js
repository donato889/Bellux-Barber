import axios from "axios";

const baseURL = "http://localhost:3001";

// Conexión para clientes
export const api = axios.create({
    baseURL
});

// Conexión para el dueño
export const apiDueno = axios.create({
    baseURL
});

// Token de clientes
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

// Token exclusivo del dueño
apiDueno.interceptors.request.use((config) => {
    const token = localStorage.getItem("tokenDueno");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});
