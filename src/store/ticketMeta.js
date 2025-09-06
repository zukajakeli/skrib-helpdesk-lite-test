import { create } from 'zustand';

export const useTicketMeta = create((set, get) => ({
  // id -> { status: 'open'|'ack'|'resolved', assigneeId: number|null, updatedAt: number }
  metaById: {},
  upsert(id, partial) {
    set((state) => {
      const prev = state.metaById[id] || {
        status: 'open',
        assigneeId: null,
        updatedAt: Date.now(),
      };
      return {
        metaById: {
          ...state.metaById,
          [id]: { ...prev, ...partial, updatedAt: Date.now() },
        },
      };
    });
  },
  bulkInitialize(ids) {
    const now = Date.now();
    set((state) => {
      const next = { ...state.metaById };
      for (const id of ids) {
        if (!next[id])
          next[id] = { status: 'open', assigneeId: null, updatedAt: now };
      }
      return { metaById: next };
    });
  },
  bulkSeedFromTickets(tickets) {
    const now = Date.now();
    set((state) => {
      const next = { ...state.metaById };
      for (const t of tickets) {
        if (!next[t.id]) {
          next[t.id] = {
            status: 'open',
            assigneeId: typeof t.userId === 'number' ? t.userId : null,
            updatedAt: now,
          };
        }
      }
      return { metaById: next };
    });
  },
  migrate(oldId, newId) {
    set((state) => {
      if (!(oldId in state.metaById)) return {};
      const { [oldId]: oldMeta, ...rest } = state.metaById;
      return { metaById: { ...rest, [newId]: oldMeta } };
    });
  },
}));
