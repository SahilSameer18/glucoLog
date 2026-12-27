// Reading API calls.
import { api } from './axios.js';

export const readingsApi = {
  async list(date) {
    const res = await api.get('/readings', { params: date ? { date } : undefined });
    return res.data;
  },
  async create(data) {
    const res = await api.post('/readings', data);
    return res.data;
  },
  async update(id, data) {
    const res = await api.put(`/readings/${id}`, data);
    return res.data;
  },
  async remove(id) {
    const res = await api.delete(`/readings/${id}`);
    return res.data;
  },
};
