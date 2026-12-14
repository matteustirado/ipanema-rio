import { Outlet } from 'react-router-dom';
import { TopNav } from './TopNav';

export function MainLayout({ activeSection, onSelectNav }) {
  return (
    <div className="min-h-dvh bg-emerald-canvas text-alabaster">
      <TopNav activeSection={activeSection} onSelectNav={onSelectNav} />

      <main>
        <Outlet />
      </main>
    </div>
  );
}