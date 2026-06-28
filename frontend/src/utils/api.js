const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

let authToken = null;

/**
 * Handle API responses and throw informative errors
 */
const handleResponse = async (response) => {
  const isJson = response.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    if (data && data.errors && Array.isArray(data.errors)) {
      throw new Error(data.errors.join(', '));
    }
    const errorMsg = data?.message || `HTTP error! Status: ${response.status}`;
    throw new Error(errorMsg);
  }

  return data;
};

// Helper for HTTP requests that automatically embeds authorization headers
const fetchWithAuth = async (url, options = {}) => {
  const headers = {
    ...options.headers
  };

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  return fetch(url, {
    ...options,
    headers
  });
};

export const api = {
  /**
   * Set JWT Auth Token in memory
   */
  setToken(token) {
    authToken = token;
  },

  // --- Auth & User APIs ---
  async login(credentials) {
    const response = await fetch(`${API_BASE_URL}/users/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });
    return handleResponse(response);
  },

  async register(details) {
    const response = await fetch(`${API_BASE_URL}/users/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(details)
    });
    return handleResponse(response);
  },

  async getProfile() {
    const response = await fetchWithAuth(`${API_BASE_URL}/users/profile`);
    return handleResponse(response);
  },

  async updateProfile(details) {
    const response = await fetchWithAuth(`${API_BASE_URL}/users/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(details)
    });
    return handleResponse(response);
  },

  // --- Task CRUD APIs ---
  async getTasks(filters = {}) {
    const params = new URLSearchParams();
    if (filters.status) params.append('status', filters.status);
    if (filters.priority) params.append('priority', filters.priority);
    if (filters.category) params.append('category', filters.category);
    if (filters.search) params.append('search', filters.search);
    if (filters.sortBy) params.append('sortBy', filters.sortBy);

    const url = `${API_BASE_URL}/tasks?${params.toString()}`;
    const response = await fetchWithAuth(url);
    return handleResponse(response);
  },

  async getTask(id) {
    const response = await fetchWithAuth(`${API_BASE_URL}/tasks/${id}`);
    return handleResponse(response);
  },

  async createTask(taskData) {
    const response = await fetchWithAuth(`${API_BASE_URL}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(taskData)
    });
    return handleResponse(response);
  },

  async updateTask(id, taskData) {
    const response = await fetchWithAuth(`${API_BASE_URL}/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(taskData)
    });
    return handleResponse(response);
  },

  async deleteTask(id) {
    const response = await fetchWithAuth(`${API_BASE_URL}/tasks/${id}`, {
      method: 'DELETE'
    });
    return handleResponse(response);
  },

  async getStats() {
    const response = await fetchWithAuth(`${API_BASE_URL}/tasks/stats`);
    return handleResponse(response);
  }
};
