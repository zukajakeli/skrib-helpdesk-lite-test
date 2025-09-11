import { useEffect, memo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { keys } from '../lib/keys';
import { useFilters } from '../store/filters';
import { useDebouncedValue } from '../hooks/useDebouncedValue';

const FiltersBar = () => {
  const { data: users } = useQuery({
    queryKey: keys.users,
    queryFn: api.listUsers,
  });
  const {
    status,
    assigneeId,
    search,
    hugeMode,
    setStatus,
    setAssigneeId,
    setSearch,
    setHugeMode,
  } = useFilters();
  const debouncedSearch = useDebouncedValue(search, 300);

  useEffect(() => {
    void debouncedSearch;
  }, [debouncedSearch]);

  return (
    <form
      className='flex flex-wrap items-center gap-3'
      role='search'
      aria-label='Filter tickets'
      onSubmit={(e) => e.preventDefault()}>
      <label className='flex items-center gap-2 text-sm'>
        <span className='text-neutral-700'>Status</span>
        <select
          className='rounded-md border px-2 py-1'
          aria-label='Status filter'
          value={status}
          onChange={(e) => setStatus(e.target.value)}>
          <option value='all'>All</option>
          <option value='open'>Open</option>
          <option value='ack'>Acknowledged</option>
          <option value='resolved'>Resolved</option>
        </select>
      </label>

      <label className='flex items-center gap-2 text-sm'>
        <span className='text-neutral-700'>Assignee</span>
        <select
          className='rounded-md border px-2 py-1'
          aria-label='Assignee filter'
          value={assigneeId}
          onChange={(e) =>
            setAssigneeId(
              e.target.value === 'all' ? 'all' : Number(e.target.value)
            )
          }>
          <option value='all'>All</option>
          {users?.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>
      </label>

      <label className='flex-1 min-w-[200px]'>
        <span className='sr-only'>Search</span>
        <input
          type='search'
          className='w-full rounded-md border px-3 py-2'
          placeholder='Search title or body…'
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label='Search tickets'
        />
      </label>

      <label className='inline-flex items-center gap-2 text-sm'>
        <input
          type='checkbox'
          className='size-4'
          checked={hugeMode}
          onChange={(e) => setHugeMode(e.target.checked)}
        />
        <span>50k test</span>
      </label>
    </form>
  );
};

export default memo(FiltersBar);
