// Shared Axios instance configured to send httpOnly cookies with every request.
import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api',
  withCredentials: true,
});

// Pull the backend error message out of an Axios error.
export function getErrorMessage(err) {
  return err?.response?.data?.message || 'Something went wrong. Please try again.';
}
