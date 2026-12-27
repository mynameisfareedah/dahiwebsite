import { useCallback, useEffect, useRef, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar, Topbar } from '../components';

/**
 * AdminLayout Component
 * Main layout for authenticated admin pages
 * Includes sidebar, topbar, and content area
 */
export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [desktopSidebarCollapsed, setDesktopSidebarCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(
    () => window.matchMedia?.('(max-width: 1023px)').matches ?? true
  );
  const menuButtonRef = useRef(null);
  const previousSidebarOpenRef = useRef(false);

  useEffect(() => {
    if (!window.matchMedia) return undefined;

    const breakpoint = window.matchMedia('(max-width: 1023px)');
    const updateViewport = (event) => {
      setIsMobile(event.matches);
      if (!event.matches) setSidebarOpen(false);
    };

    updateViewport(breakpoint);
    if (breakpoint.addEventListener) {
      breakpoint.addEventListener('change', updateViewport);
    } else {
      breakpoint.addListener?.(updateViewport);
    }

    return () => {
      if (breakpoint.removeEventListener) {
        breakpoint.removeEventListener('change', updateViewport);
      } else {
        breakpoint.removeListener?.(updateViewport);
      }
    };
  }, []);

  useEffect(() => {
    if (previousSidebarOpenRef.current && !sidebarOpen && isMobile) {
      menuButtonRef.current?.focus();
    }
    previousSidebarOpenRef.current = sidebarOpen;
  }, [isMobile, sidebarOpen]);

  const closeSidebar = useCallback(() => {
    setSidebarOpen(false);
  }, []);

  const toggleSidebar = useCallback(() => {
    setSidebarOpen((isOpen) => !isOpen);
  }, []);

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar
        isOpen={sidebarOpen}
        isMobile={isMobile}
        isCollapsed={desktopSidebarCollapsed}
        onClose={closeSidebar}
      />

      <div
        className="flex flex-col flex-1 min-w-0"
        inert={sidebarOpen && isMobile ? '' : undefined}
      >
        <Topbar
          onSidebarToggle={toggleSidebar}
          onSidebarCollapse={() => setDesktopSidebarCollapsed((collapsed) => !collapsed)}
          sidebarOpen={sidebarOpen}
          sidebarCollapsed={desktopSidebarCollapsed}
          menuButtonRef={menuButtonRef}
        />

        <main
          className={`flex-1 p-6 ${sidebarOpen && isMobile ? 'overflow-hidden' : 'overflow-auto'}`}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}

