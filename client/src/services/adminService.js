import { apiFetch } from './apiFetch';
import { API_BASE_URL } from '../config/apiConfig';

export const adminRequest = async (endpoint, options = {}) => {
    const token = localStorage.getItem('admin_token');
    const response = await apiFetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
            ...(options.body && !(options.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
            Authorization: `Bearer ${token}`,
            ...options.headers,
        },
    });
    const data = response.status === 204 ? null : await response.json();
    if (!response.ok) throw new Error(data?.message || 'Permintaan gagal diproses. Silakan coba lagi.');
    return data;
};
