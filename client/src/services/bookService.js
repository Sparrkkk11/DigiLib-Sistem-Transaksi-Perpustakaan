import { fetchAPI } from './api';

export const getAllBooks = () => fetchAPI('/books', {}, 'admin');

export const createBook = (formData) => fetchAPI('/books', { method: 'POST', body: formData }, 'admin');

export const updateBook = (id, formData) => fetchAPI(`/books/${id}`, { method: 'PUT', body: formData }, 'admin');

export const deleteBook = (id) => fetchAPI(`/books/${id}`, { method: 'DELETE' }, 'admin');

export const toggleRecommend = (id) => fetchAPI(`/books/${id}/recommend`, { method: 'PUT' }, 'admin');