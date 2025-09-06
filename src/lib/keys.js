export const keys = {
  tickets: (filters) => ['tickets', filters],
  ticket: (id) => ['ticket', id],
  notes: (ticketId) => ['notes', ticketId],
  users: ['users'],
};
