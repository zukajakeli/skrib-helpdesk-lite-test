import { useVirtualizer } from '@tanstack/react-virtual';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import KeyboardListNav from './KeyboardListNav';

export default function VirtualTicketList({ tickets }) {
  const parentRef = useRef(null);
  const rowVirtualizer = useVirtualizer({
    count: tickets.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 88,
    overscan: 8,
  });

  const items = rowVirtualizer.getVirtualItems();
  const totalSize = rowVirtualizer.getTotalSize();

  return (
    <div
      ref={parentRef}
      className='h-[70vh] overflow-auto'
      role='list'
      aria-label='Tickets'>
      <KeyboardListNav
        itemCount={tickets.length}
        onActivate={(index) => {
          const el = document.querySelector(`[data-kbd-index="${index}"] a`);
          el?.click();
        }}
      />
      <div style={{ height: totalSize, position: 'relative' }}>
        {items.map((vi) => {
          const t = tickets[vi.index];
          return (
            <div
              key={t.id}
              role='listitem'
              className='absolute left-0 right-0 border-b bg-white'
              style={{ transform: `translateY(${vi.start}px)` }}
              data-kbd-index={vi.index}>
              <div className='p-4 flex items-start gap-4'>
                <div className='flex-1'>
                  <Link
                    className='font-medium text-indigo-700 hover:underline'
                    to={`/tickets/${t.id}`}>
                    {t.title}
                  </Link>
                  <p className='text-sm text-neutral-600 line-clamp-2'>
                    {t.body}
                  </p>
                </div>
                <span className='shrink-0 text-xs text-neutral-500'>
                  #{t.id}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
