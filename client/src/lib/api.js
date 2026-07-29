import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'https://interactive-lead-pipeline-secure-voice.onrender.com/';

function handleUnauthorized(error) {
  if (error.response?.status === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    if (window.location.pathname !== '/login') {
      window.location.replace('/login');
    }
  }

  return Promise.reject(error);
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 300000,
});

api.interceptors.response.use(
  (response) => response,
  handleUnauthorized
);

/**
 * Creates an authenticated Axios instance.
 */
export function createApi(token) {
  const authenticatedApi = axios.create({
    baseURL: API_BASE_URL,
    timeout: 300000,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  authenticatedApi.interceptors.response.use(
    (response) => response,
    handleUnauthorized
  );

  return authenticatedApi;
}

/**
 * Update a voice note transcript.
 */
export function updateNote(apiInstance, noteId, transcript) {
  return apiInstance.put(`/api/notes/${noteId}`, {
    transcript,
  });
}

/**
 * Delete a voice note.
 */
export function deleteNote(apiInstance, noteId) {
  return apiInstance.delete(`/api/notes/${noteId}`);
}
