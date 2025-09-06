export function SkeletonLine({ className = '' }) {
  return (
    <div className={`animate-pulse rounded bg-neutral-200 ${className}`} />
  );
}

export function TicketsSkeleton() {
  return (
    <div className='p-4 space-y-4'>
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className='space-y-2'>
          <SkeletonLine className='h-4 w-1/2' />
          <SkeletonLine className='h-3 w-11/12' />
        </div>
      ))}
    </div>
  );
}

export function TicketDetailSkeleton() {
  return (
    <div className='space-y-4'>
      <SkeletonLine className='h-6 w-1/3' />
      <div className='grid gap-4 lg:grid-cols-3'>
        <div className='lg:col-span-2 space-y-3'>
          <SkeletonLine className='h-10 w-full' />
          <SkeletonLine className='h-40 w-full' />
        </div>
        <div className='space-y-3'>
          <SkeletonLine className='h-10 w-full' />
          <SkeletonLine className='h-10 w-full' />
        </div>
      </div>
    </div>
  );
}
