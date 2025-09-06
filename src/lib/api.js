const API_BASE = 'https://jsonplaceholder.typicode.com';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(text || `Request failed: ${res.status}`);
  }
  return res.json();
}

export const api = {
  // Tickets (posts)
  listTickets: () => request('/posts'),
  getTicket: (id) => request(`/posts/${id}`),
  createTicket: (data) =>
    request('/posts', { method: 'POST', body: JSON.stringify(data) }),
  updateTicket: (id, data) =>
    request(`/posts/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteTicket: (id) => request(`/posts/${id}`, { method: 'DELETE' }),

  // Notes (comments)
  listNotes: (ticketId) => request(`/posts/${ticketId}/comments`),
  createNote: (data) =>
    request('/comments', { method: 'POST', body: JSON.stringify(data) }),

  // Users (assignees)
  listUsers: () => request('/users'),
};
