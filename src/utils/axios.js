import axios from 'axios';
import { getToken, encerrarSessao } from '@/utils/sessao';

const api = axios.create({
    baseURL: 'http://localhost:3333'
});

// Envia o token salvo no login em todas as requisições (o backend espera "Bearer <token>").
api.interceptors.request.use((config) => {
    const token = getToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response.data,
    (error) => {
        // Token expirado ou inválido: limpa a sessão e volta para o login.
        const enviouToken = Boolean(error.config?.headers?.Authorization);
        if (error.response?.status === 401 && enviouToken && typeof window !== 'undefined') {
            encerrarSessao();
            if (window.location.pathname !== '/') {
                window.location.href = '/';
            }
        }
        return Promise.reject(error);
    }
);


export default api;
