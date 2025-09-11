import { useParams, useNavigate } from 'react-router-dom';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api.js';
import { keys } from '../../lib/keys.js';
import { useTicketMeta } from '../../store/ticketMeta.js';
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js';
import DOMPurify from 'dompurify';
import { marked } from 'marked';
import { useToast } from '../../components/ToastProvider.jsx';

export const useTicketDetailPage = () => {
  const toast = useToast();
  const { id } = useParams();
  const ticketId = isNaN(Number(id)) ? id : Number(id);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { metaById, upsert } = useTicketMeta();
  const meta = metaById[ticketId] || {
    status: 'open',
    assigneeId: null,
    updatedAt: 0,
  };

  const ticketQuery = useQuery({
    queryKey: keys.ticket(ticketId),
    queryFn: () => api.getTicket(ticketId),
    placeholderData: (prev) => prev,
    refetchInterval: 15000,
  });

  const usersQuery = useQuery({
    queryKey: keys.users,
    queryFn: api.listUsers,
    placeholderData: (p) => p,
  });
  const notesQuery = useQuery({
    queryKey: keys.notes(ticketId),
    queryFn: () => api.listNotes(ticketId),
    placeholderData: (p) => p,
  });

  const [title, setTitle] = useState(ticketQuery.data?.title || '');
  const [body, setBody] = useState(ticketQuery.data?.body || '');
  const debouncedBody = useDebouncedValue(body, 500);

  useEffect(() => {
    if (ticketQuery.data) {
      setTitle(ticketQuery.data.title);
      setBody(ticketQuery.data.body);
    }
  }, [ticketQuery.data]);

  // Conflict detection on background refresh
  const lastSeenDataUpdatedAt = useRef(ticketQuery.dataUpdatedAt);
  const [hasConflict, setHasConflict] = useState(false);
  useEffect(() => {
    if (!ticketQuery.data) return;
    if (ticketQuery.dataUpdatedAt > lastSeenDataUpdatedAt.current) {
      const server = ticketQuery.data;
      if (server.title !== title || server.body !== body) {
        setHasConflict(true);
      }
      lastSeenDataUpdatedAt.current = ticketQuery.dataUpdatedAt;
    }
  }, [ticketQuery.dataUpdatedAt, ticketQuery.data, title, body]);

  function maybeFail() {
    return Math.random() < 0.15;
  }

  const updateMutation = useMutation({
    mutationFn: async (partial) => {
      if (maybeFail()) throw new Error('Simulated network error');
      return api.updateTicket(ticketId, partial);
    },
    onMutate: async (partial) => {
      await qc.cancelQueries({ queryKey: keys.ticket(ticketId) });
      const prev = qc.getQueryData(keys.ticket(ticketId));
      qc.setQueryData(keys.ticket(ticketId), (old) => ({ ...old, ...partial }));
      if (partial.title || partial.body)
        upsert(ticketId, { updatedAt: Date.now() });
      return { prev };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) qc.setQueryData(keys.ticket(ticketId), ctx.prev);
      toast('Failed to save changes. Rolled back.', 'error');
    },
  });

  useEffect(() => {
    if (debouncedBody !== undefined && ticketQuery.data) {
      if (debouncedBody !== ticketQuery.data.body) {
        updateMutation.mutate({ body: debouncedBody });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedBody]);

  const createNote = useMutation({
    mutationFn: async (text) => {
      if (maybeFail()) throw new Error('Simulated network error');
      return api.createNote({
        postId: ticketId,
        body: text,
        name: 'You',
        email: 'you@example.com',
      });
    },
    onMutate: async (text) => {
      await qc.cancelQueries({ queryKey: keys.notes(ticketId) });
      const prev = qc.getQueryData(keys.notes(ticketId));
      const optimistic = {
        id: `tmp-${Date.now()}`,
        body: text,
        name: 'You',
        email: 'you@example.com',
      };
      qc.setQueryData(keys.notes(ticketId), (old = []) => [optimistic, ...old]);
      upsert(ticketId, { updatedAt: Date.now() });
      return { prev };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) qc.setQueryData(keys.notes(ticketId), ctx.prev);
      toast('Failed to post note. Rolled back.', 'error');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (maybeFail()) throw new Error('Simulated network error');
      return api.deleteTicket(ticketId);
    },
    onMutate: async () => {
      await qc.cancelQueries({ queryKey: keys.tickets({}) });
      const prev = qc.getQueryData(keys.tickets({}));
      qc.setQueryData(keys.tickets({}), (old = []) =>
        old.filter((t) => String(t.id) !== String(ticketId))
      );
      navigate('/');
      return { prev };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) qc.setQueryData(keys.tickets({}), ctx.prev);
      toast('Failed to delete. Restored ticket.', 'error');
    },
  });

  const users = useMemo(() => usersQuery.data || [], [usersQuery.data]);
  const notes = useMemo(() => notesQuery.data || [], [notesQuery.data]);
  const compiled = useMemo(
    () => ({ __html: DOMPurify.sanitize(marked.parse(body || '')) }),
    [body]
  );

  return {
    ticketId,
    ticketQuery,
    title,
    body,
    meta,
    hasConflict,
    createNote,
    deleteMutation,
    users,
    notes,
    compiled,
    updateMutation,
    setTitle,
    setBody,
    debouncedBody,
    setHasConflict,
  };
};
