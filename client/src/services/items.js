import api from './api';

export const getItems = async (search = '') => {
  const params = search && search.trim() ? { search: search.trim() } : {};
  const response = await api.get('/items', { params });
  return response.data;
};

export const getItemById = async (id) => {
  const response = await api.get(`/items/${id}`);
  return response.data;
};

export const createItem = async (payload) => {
  const response = await api.post('/items', payload);
  return response.data;
};

export const updateItem = async (id, payload) => {
  const response = await api.put(`/items/${id}`, payload);
  return response.data;
};

export const deleteItem = async (id) => {
  const response = await api.delete(`/items/${id}`);
  return response.data;
};
