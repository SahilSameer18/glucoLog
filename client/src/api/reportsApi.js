// Report API calls.
import { api } from './axios.js';

export const reportsApi = {
  async get(type, date) {
    const res = await api.get(`/reports/${type}`, { params: { date } });
    return res.data;
  },
};
