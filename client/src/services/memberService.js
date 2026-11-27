import { apiFetch } from './apiFetch';
import { API_BASE_URL } from '../config/apiConfig';

export const memberRequest = async (endpoint, options = {}) => {
    const response = await apiFetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
            ...(options.body ? { 'Content-Type': 'application/json' } : {}),
            Authorization: `Bearer ${localStorage.getItem('user_token')}`,
            ...options.headers,
        },
    });
    const data = response.status === 204 ? null : await response.json();
    if (!response.ok) {
        const error = new Error(data?.message || 'Permintaan gagal diproses. Silakan coba lagi.');
        error.status = response.status;
        throw error;
    }
    return data;
};
