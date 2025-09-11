import { TicketDetailSkeleton } from '../../components/Skeletons.jsx';
import { useTicketMeta } from '../../store/ticketMeta.js';
import { useTicketDetailPage } from './useTicketDetailPage.js';
import { useState, useCallback, memo } from 'react';

export default function TicketDetailPage() {
  const {
    ticketId,
    ticketQuery,
    deleteMutation,
    createNote,
    updateMutation,
    hasConflict,
    setHasConflict,
    setBody,
    setTitle,
    title,
    body,
    compiled,
    meta,
    users,
    notes,
  } = useTicketDetailPage();
  const { upsert } = useTicketMeta();

  const handleReload = useCallback(() => {
    setTitle(ticketQuery.data.title);
    setBody(ticketQuery.data.body);
    setHasConflict(false);
  }, [ticketQuery.data, setTitle, setBody, setHasConflict]);

  const handleDismiss = useCallback(() => {
    setHasConflict(false);
  }, [setHasConflict]);

  const handleTitleBlur = useCallback(() => {
    if (title !== ticketQuery.data?.title) updateMutation.mutate({ title });
  }, [title, ticketQuery.data?.title, updateMutation]);

  const handleStatusChange = useCallback(
    (e) => {
      upsert(ticketId, { status: e.target.value });
    },
    [upsert, ticketId]
  );

  const handleAssigneeChange = useCallback(
    (e) => {
      const match = users.find(
        (u) => u.name.toLowerCase() === e.target.value.toLowerCase()
      );
      upsert(ticketId, { assigneeId: match ? match.id : null });
    },
    [users, upsert, ticketId]
  );

  const handleDelete = useCallback(() => {
    deleteMutation.mutate();
  }, [deleteMutation]);

  const handleCreateNote = useCallback(
    (text) => {
      createNote.mutate(text);
    },
    [createNote]
  );

  if (ticketQuery.isLoading) return <TicketDetailSkeleton />;

  return (
    <div className='space-y-4'>
      <div className='flex items-center justify-between gap-4'>
        <h1 className='text-2xl font-semibold'>Ticket #{ticketId}</h1>
        <div className='text-xs text-neutral-600'>
          Last updated:{' '}
          {meta.updatedAt ? new Date(meta.updatedAt).toLocaleString() : '—'}
        </div>
      </div>

      {hasConflict && (
        <div
          className='rounded-md border border-amber-300 bg-amber-50 p-3 text-amber-900'
          role='status'
          aria-live='polite'>
          Newer data detected on the server.{' '}
          <button className='underline' onClick={handleReload}>
            Reload
          </button>{' '}
          or{' '}
          <button className='underline' onClick={handleDismiss}>
            Dismiss
          </button>
        </div>
      )}

      <div className='grid gap-4 lg:grid-cols-3'>
        <div className='lg:col-span-2 space-y-3'>
          <label className='block'>
            <span className='text-sm text-neutral-700'>Title</span>
            <input
              className='mt-1 w-full rounded-md border px-3 py-2'
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={handleTitleBlur}
            />
          </label>

          <div>
            <div className='flex items-center justify-between'>
              <span className='text-sm text-neutral-700'>Body (Markdown)</span>
              {updateMutation.isPending && (
                <span className='text-xs text-indigo-600' aria-live='polite'>
                  Saving…
                </span>
              )}
            </div>
            <textarea
              className='mt-1 w-full min-h-[160px] rounded-md border px-3 py-2'
              value={body}
              onChange={(e) => setBody(e.target.value)}
              aria-label='Body editor'
            />
            <div className='mt-3'>
              <div className='text-sm text-neutral-700 mb-1'>Preview</div>
              <div
                className='prose prose-neutral max-w-none rounded-md border bg-white p-3'
                dangerouslySetInnerHTML={compiled}
              />
            </div>
          </div>
        </div>

        <aside className='space-y-3'>
          <label className='block'>
            <span className='text-sm text-neutral-700'>Status</span>
            <select
              className='mt-1 w-full rounded-md border px-2 py-2'
              value={meta.status}
              onChange={handleStatusChange}>
              <option value='open'>Open</option>
              <option value='ack'>Acknowledged</option>
              <option value='resolved'>Resolved</option>
            </select>
          </label>

          <label className='block'>
            <span className='text-sm text-neutral-700'>Assignee</span>
            <input
              className='mt-1 w-full rounded-md border px-3 py-2'
              list='assignees'
              placeholder='Unassigned'
              defaultValue={
                users.find((u) => u.id === meta.assigneeId)?.name || ''
              }
              onChange={handleAssigneeChange}
            />
            <datalist id='assignees'>
              {users.map((u) => (
                <option key={u.id} value={u.name} />
              ))}
            </datalist>
          </label>

          <button
            type='button'
            onClick={handleDelete}
            className='w-full rounded-md border border-red-300 bg-red-50 px-3 py-2 text-red-700 hover:bg-red-100'>
            Delete Ticket
          </button>
        </aside>
      </div>

      <section aria-label='Notes' className='space-y-3'>
        <h2 className='text-lg font-medium'>Notes</h2>
        <NewNoteForm
          onSubmit={handleCreateNote}
          isPending={createNote.isPending}
        />
        <ul role='list' className='divide-y rounded-md border bg-white'>
          {notes.map((n) => (
            <li key={n.id} className='p-3 text-sm'>
              <div className='text-neutral-800'>{n.body}</div>
              <div className='text-xs text-neutral-500'>
                — {n.email || n.name}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

const NewNoteForm = memo(function NewNoteForm({ onSubmit, isPending }) {
  const [text, setText] = useState('');

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      if (!text.trim()) return;
      onSubmit(text.trim());
      setText('');
    },
    [text, onSubmit]
  );

  const handleTextChange = useCallback((e) => {
    setText(e.target.value);
  }, []);

  return (
    <form
      className='flex items-start gap-2'
      onSubmit={handleSubmit}
      aria-label='Add note'>
      <textarea
        className='min-h-[60px] flex-1 rounded-md border px-3 py-2'
        placeholder='Write a note…'
        value={text}
        onChange={handleTextChange}
      />
      <button
        type='submit'
        className='rounded-md bg-indigo-600 px-3 py-2 text-white disabled:opacity-50'
        disabled={isPending}
        aria-live='polite'>
        {isPending ? 'Posting…' : 'Post'}
      </button>
    </form>
  );
});
