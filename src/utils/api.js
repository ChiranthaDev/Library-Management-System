// API utility functions
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

// helper to build request headers; Authorization is optional now that auth is removed
const makeHeaders = (token) => {
  const headers = {
    'Content-Type': 'application/json'
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

// Auth functions (kept for compatibility but no longer enforced)
export const login = async (username, password) => {
  return { access_token: null, username };
};

export const validateToken = async (token) => {
  return { valid: true, username: null };
};

// Books functions
export const fetchBooks = async (token) => {
  const response = await fetch(`${API_BASE_URL}/books`, {
    headers: makeHeaders(token)
  });
  return response.json();
};

export const createBook = async (token, bookData) => {
  const response = await fetch(`${API_BASE_URL}/books`, {
    method: 'POST',
    headers: makeHeaders(token),
    body: JSON.stringify(bookData)
  });
  return response.json();
};

export const updateBook = async (token, id, bookData) => {
  const response = await fetch(`${API_BASE_URL}/books/${id}`, {
    method: 'PUT',
    headers: makeHeaders(token),
    body: JSON.stringify(bookData)
  });
  return response.json();
};

export const deleteBook = async (token, id) => {
  const response = await fetch(`${API_BASE_URL}/books/${id}`, {
    method: 'DELETE',
    headers: makeHeaders(token)
  });
  return response.json();
};

// Members functions
export const fetchMembers = async (token) => {
  const response = await fetch(`${API_BASE_URL}/members`, {
    headers: makeHeaders(token)
  });
  return response.json();
};

export const createMember = async (token, memberData) => {
  const response = await fetch(`${API_BASE_URL}/members`, {
    method: 'POST',
    headers: makeHeaders(token),
    body: JSON.stringify(memberData)
  });
  return response.json();
};

export const updateMember = async (token, id, memberData) => {
  const response = await fetch(`${API_BASE_URL}/members/${id}`, {
    method: 'PUT',
    headers: makeHeaders(token),
    body: JSON.stringify(memberData)
  });
  return response.json();
};

export const deleteMember = async (token, id) => {
  const response = await fetch(`${API_BASE_URL}/members/${id}`, {
    method: 'DELETE',
    headers: makeHeaders(token)
  });
  return response.json();
};

// Transactions functions
export const fetchTransactions = async (token) => {
  const response = await fetch(`${API_BASE_URL}/transactions`, {
    headers: makeHeaders(token)
  });
  return response.json();
};

export const createTransaction = async (token, transactionData) => {
  const response = await fetch(`${API_BASE_URL}/transactions`, {
    method: 'POST',
    headers: makeHeaders(token),
    body: JSON.stringify(transactionData)
  });
  return response.json();
};

export const returnBook = async (token, id, returnData) => {
  const response = await fetch(`${API_BASE_URL}/transactions/${id}/return`, {
    method: 'PUT',
    headers: makeHeaders(token),
    body: JSON.stringify(returnData)
  });
  return response.json();
};

export const deleteTransaction = async (token, id) => {
  const response = await fetch(`${API_BASE_URL}/transactions/${id}`, {
    method: 'DELETE',
    headers: makeHeaders(token)
  });
  return response.json();
};

// Dashboard functions
export const fetchDashboardStats = async (token) => {
  const response = await fetch(`${API_BASE_URL}/dashboard/stats`, {
    headers: makeHeaders(token)
  });
  return response.json();
};

export const fetchRecentTransactions = async (token) => {
  const response = await fetch(`${API_BASE_URL}/dashboard/recent-transactions`, {
    headers: makeHeaders(token)
  });
  return response.json();
};

export const fetchOverdueBooks = async (token) => {
  const response = await fetch(`${API_BASE_URL}/dashboard/overdue-books`, {
    headers: makeHeaders(token)
  });
  return response.json();
};