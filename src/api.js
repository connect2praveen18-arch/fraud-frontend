 import axios from 'axios';

// base URL of your Spring Boot app
const API = axios.create({
    baseURL: 'http://localhost:8080'
});

// automatically adds JWT token to every request
API.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// auth APIs
export const login = (data) => API.post('/api/auth/login', data);
export const register = (data) => API.post('/api/auth/register', data);

// account APIs
export const createAccount = (userId) => API.post(`/api/accounts/create?userId=${userId}`);
export const getAccount = (userId) => API.get(`/api/accounts/user?userId=${userId}`);

// transaction APIs
export const createTransaction = (data) => API.post('/api/transactions/create', data);
export const getTransactions = (accountId) => API.get(`/api/transactions?accountId=${accountId}`);