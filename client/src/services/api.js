import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function extractApiErrorMessage(error, fallbackMessage = 'Something went wrong.') {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }

  if (error?.message === 'Network Error') {
    return 'Unable to reach the server. Please check that the backend is running.';
  }

  return error?.message || fallbackMessage;
}

export default api;
