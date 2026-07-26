import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://interactive-lead-pipeline-secure-voice.onrender.com';

// A pre-configured instance for public routes
export const api = axios.create({
  baseURL: API_BASE_URL
});

// Response interceptor to handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear stale auth data on unauthorized
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // If not already on login page, redirect
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

/**
 * Creates an authenticated API instance.
 * @param {string} token The JWT token.
 * @returns An axios instance with Authorization headers.
 */
export function createApi(token) {
  // Create a new instance for authenticated requests
  const authenticatedApi = axios.create({
    baseURL: API_BASE_URL,
    headers: { Authorization: `Bearer ${token}` }
  });
  // You can also attach the same interceptor here if needed
  return authenticatedApi;
}

/**
 * Updates a specific voice note.
 * @param {import('axios').AxiosInstance} api - The axios instance.
 * @param {string} noteId - The ID of the note to update.
 * @param {string} transcript - The new transcript text.
 */
export function updateNote(api, noteId, transcript) {
  return api.put(`/api/notes/${noteId}`, { transcript });
}

/**
 * Deletes a specific voice note.
 * @param {import('axios').AxiosInstance} api - The axios instance.
 * @param {string} noteId - The ID of the note to delete.
 */
export function deleteNote(api, noteId) {
  return api.delete(`/api/notes/${noteId}`);
}
