import { Outlet, NavLink } from 'react-router-dom';

function App() {
  return (
    <div className='min-h-full grid grid-rows-[auto,1fr]'>
      <header className='sticky top-0 z-10 border-b bg-white/70 backdrop-blur supports-[backdrop-filter]:bg-white/50'>
        <div
          className='mx-auto max-w-6xl px-4 py-3 flex items-center justify-between'
          role='navigation'
          aria-label='Primary'>
          <NavLink to='/' className='font-semibold text-lg'>
            Helpdesk Lite
          </NavLink>
          <nav className='flex gap-4'>
            <NavLink
              to='/'
              className={({ isActive }) =>
                isActive
                  ? 'text-indigo-600 font-medium'
                  : 'text-neutral-600 hover:text-neutral-900'
              }>
              Tickets
            </NavLink>
          </nav>
        </div>
      </header>
      <main
        id='main'
        className='mx-auto max-w-6xl w-full px-4 py-6'
        role='main'
        aria-live='polite'>
        <Outlet />
      </main>
    </div>
  );
}

export default App;
