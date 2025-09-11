import { useCallback } from 'react';
import { TicketsSkeleton } from '../../components/Skeletons.jsx';
import FiltersBar from '../../components/FiltersBar.jsx';
import VirtualTicketList from '../../components/VirtualTicketList.jsx';
import { useTicketsPage } from './useTicketsPage.js';

export default function TicketsPage() {
  const {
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
  } = useTicketsPage();

  const handleToggleCreate = useCallback(() => {
    setShowCreate((s) => !s);
  }, [setShowCreate]);

  const handleCreateSubmit = useCallback(
    (e) => {
      e.preventDefault();
      const userId = newAssignee === 'all' ? 1 : Number(newAssignee);
      createMutation.mutate({
        title: newTitle || 'New ticket',
        body: newBody || 'Describe the issue…',
        userId,
      });
    },
    [newAssignee, newTitle, newBody, createMutation]
  );

  const handleCancelCreate = useCallback(() => {
    setShowCreate(false);
  }, [setShowCreate]);

  const handleRetry = useCallback(() => {
    refetch();
  }, [refetch]);

  return (
    <div className='space-y-4'>
      <div className='flex items-center justify-between'>
        <h1 className='text-2xl font-semibold'>Tickets</h1>
        <button
          type='button'
          onClick={handleToggleCreate}
          className='rounded-md bg-indigo-600 px-3 py-2 text-white disabled:opacity-50'
          disabled={createMutation.isPending}
          aria-live='polite'>
          {showCreate ? 'Cancel' : 'Create Ticket'}
        </button>
      </div>
      {showCreate && (
        <form
          className='rounded-lg border bg-white p-4 space-y-3'
          onSubmit={handleCreateSubmit}
          aria-label='Create ticket'>
          <div className='grid gap-3 md:grid-cols-2'>
            <label className='block'>
              <span className='text-sm text-neutral-700'>Title</span>
              <input
                className='mt-1 w-full rounded-md border px-3 py-2'
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
              />
            </label>
            <label className='block'>
              <span className='text-sm text-neutral-700'>Assignee</span>
              <select
                className='mt-1 w-full rounded-md border px-2 py-2'
                value={newAssignee}
                onChange={(e) => setNewAssignee(e.target.value)}>
                <option value='all'>Unassigned</option>
                {users?.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className='block'>
            <span className='text-sm text-neutral-700'>Body</span>
            <textarea
              className='mt-1 w-full min-h-[100px] rounded-md border px-3 py-2'
              value={newBody}
              onChange={(e) => setNewBody(e.target.value)}
            />
          </label>
          <div className='flex items-center gap-2'>
            <button
              type='submit'
              className='rounded-md bg-indigo-600 px-3 py-2 text-white disabled:opacity-50'
              disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Creating…' : 'Create'}
            </button>
            <button
              type='button'
              className='rounded-md border px-3 py-2'
              onClick={handleCancelCreate}>
              Cancel
            </button>
          </div>
        </form>
      )}
      <FiltersBar />
      <div
        className='rounded-lg border bg-white'
        role='region'
        aria-label='Tickets list'>
        {isLoading ? (
          <TicketsSkeleton />
        ) : isError ? (
          <div className='p-4 text-sm'>
            <div className='text-red-700'>Failed to load tickets.</div>
            <div className='text-neutral-600 mt-1'>
              {String(error?.message || 'Unknown error')}
            </div>
            <button
              type='button'
              className='mt-3 rounded-md border px-3 py-2'
              onClick={handleRetry}>
              Retry
            </button>
          </div>
        ) : (
          <VirtualTicketList tickets={sorted} />
        )}
      </div>
    </div>
  );
}
