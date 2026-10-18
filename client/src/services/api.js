import { apiFetch } from "./apiFetch.js";
import { API_BASE_URL } from '../config/apiConfig';

export const fetchAPI = async (endpoint, options = {}, role = 'user') => {
    const tokenKey = role === 'admin' ? 'admin_token' : 'user_token';
    const token = localStorage.getItem(tokenKey);

    const headers = {
        ...(options.body && !(options.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        ...options.headers,
    };

    const response = await apiFetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    const data = await response.json();
    
    if (!response.ok) {
        throw new Error(data.message || 'Terjadi kesalahan pada server');
    }
    
    return data; 
};