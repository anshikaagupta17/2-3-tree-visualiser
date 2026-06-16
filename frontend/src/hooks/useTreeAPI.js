import { useState, useCallback } from 'react';

const API_BASE_URL = 'https://two-three-tree-backend.onrender.com/api';

export function useTreeAPI() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const request = useCallback(async (endpoint, method = 'GET', body = null) => {
    setLoading(true);
    setError(null);
    try {
      const config = {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
      };
      if (body) {
        config.body = JSON.stringify(body);
      }
      
      const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setLoading(false);
      return data;
    } catch (err) {
      setLoading(false);
      setError(err.message);
      throw err;
    }
  }, []);

  const getTree = useCallback(() => request('/tree'), [request]);
  const insertKey = useCallback((key) => request('/insert', 'POST', { key }), [request]);
  const deleteKey = useCallback((key) => request('/delete', 'POST', { key }), [request]);
  const searchKey = useCallback((key) => request('/search', 'POST', { key }), [request]);
  const resetTree = useCallback(() => request('/reset', 'POST'), [request]);

  return {
    loading,
    error,
    getTree,
    insertKey,
    deleteKey,
    searchKey,
    resetTree
  };
}
