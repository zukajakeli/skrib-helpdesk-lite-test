import { create } from 'zustand';

export const useFilters = create((set) => ({
  status: 'all', // 'all' | 'open' | 'ack' | 'resolved'
  assigneeId: 'all', // 'all' | number
  search: '',
  hugeMode: false, // duplicates data locally for virtualization tests
  setStatus: (status) => set({ status }),
  setAssigneeId: (assigneeId) => set({ assigneeId }),
  setSearch: (search) => set({ search }),
  setHugeMode: (hugeMode) => set({ hugeMode }),
}));
