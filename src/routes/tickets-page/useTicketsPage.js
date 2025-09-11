import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api.js';
import { keys } from '../../lib/keys.js';
import { useFilters } from '../../store/filters.js';
import { useTicketMeta } from '../../store/ticketMeta.js';
import { useToast } from '../../components/ToastProvider.jsx';

export const useTicketsPage = () => {
  const qc = useQueryClient();
  const toast = useToast();
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: keys.tickets({}),
    queryFn: api.listTickets,
  });
  const { data: users } = useQuery({
    queryKey: keys.users,
    queryFn: api.listUsers,
  });
  const { status, assigneeId, search, hugeMode } = useFilters();
  const { bulkInitialize, bulkSeedFromTickets, metaById, upsert } =
    useTicketMeta();
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [newAssignee, setNewAssignee] = useState('all');

  // Initialize meta for fetched tickets
  useEffect(() => {
    if (data && data.length) {
      const ids = data.map((t) => t.id);
      bulkInitialize(ids);
      bulkSeedFromTickets(data);
    }
  }, [data, bulkInitialize, bulkSeedFromTickets]);

  const createMutation = useMutation({
    mutationFn: async (payload) => {
      if (Math.random() < 0.15) throw new Error('Simulated network error');
      return api.createTicket(payload);
    },
    onMutate: async (payload) => {
      await qc.cancelQueries({ queryKey: keys.tickets({}) });
      const previous = qc.getQueryData(keys.tickets({}));
      const optimistic = {
        id: `tmp-${Date.now()}`,
        title: payload.title,
        body: payload.body,
        userId: payload.userId,
      };
      qc.setQueryData(keys.tickets({}), (old = []) => [optimistic, ...old]);
      upsert(optimistic.id, { status: 'open', assigneeId: payload.userId });
      return { previous, optimisticId: optimistic.id };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) qc.setQueryData(keys.tickets({}), ctx.previous);
      toast('Failed to create ticket. Rolled back.', 'error');
    },
    onSuccess: (data, _vars, ctx) => {
      if (!ctx?.optimisticId) return;
      qc.setQueryData(keys.tickets({}), (old = []) =>
        old.map((t) =>
          String(t.id) === String(ctx.optimisticId)
            ? { ...t, id: data?.id ?? t.id }
            : t
        )
      );
      if (data?.id && ctx.optimisticId !== data.id) {
        useTicketMeta.getState().migrate(ctx.optimisticId, data.id);
      }
      setShowCreate(false);
      setNewTitle('');
      setNewBody('');
      setNewAssignee('all');
    },
  });

  const repeated = useMemo(() => {
    const base = data || [];
    if (!hugeMode) return base;
    if (base.length === 0) return base;

    return Array.from({ length: Math.ceil(50000 / base.length) }, (_, i) =>
      base.map((t) => ({ ...t, id: `${t.id}-${i}` }))
    )
      .flat()
      .slice(0, 50000);
  }, [hugeMode, data]);

  const filtered = useMemo(() => {
    return repeated.filter((t) => {
      const meta = metaById[t.id] || {};
      const matchStatus = status === 'all' ? true : meta.status === status;
      const matchAssignee =
        assigneeId === 'all'
          ? true
          : t.userId === assigneeId || meta.assigneeId === assigneeId;
      const q = search.trim().toLowerCase();
      const matchText = q
        ? t.title.toLowerCase().includes(q) || t.body.toLowerCase().includes(q)
        : true;
      return matchStatus && matchAssignee && matchText;
    });
  }, [repeated, metaById, status, assigneeId, search]);

  const sorted = useMemo(() => {
    return filtered.sort((a, b) => {
      const ma = metaById[a.id]?.updatedAt || 0;
      const mb = metaById[b.id]?.updatedAt || 0;
      return mb - ma;
    });
  }, [filtered, metaById]);

  return {
    sorted,
    showCreate,
    setShowCreate,
    newTitle,
    setNewTitle,
    newBody,
    setNewBody,
    newAssignee,
    setNewAssignee,
    createMutation,
    users,
    isLoading,
    isError,
    error,
    refetch,
  };
};
