import { fetchAPI } from './api';

export const loginUser = (credentials) => fetchAPI('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }, 'user');

export const loginAdmin = (credentials) => fetchAPI('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }, 'admin');

export const loginQR = (qrSecret) => fetchAPI('/auth/login-qr', { method: 'POST', body: JSON.stringify({ qrSecret }) }, 'user');

export const registerUser = (userData) => fetchAPI('/auth/register', { method: 'POST', body: JSON.stringify(userData) }, 'user');