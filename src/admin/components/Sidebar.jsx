import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Calendar,
  BookOpen,
  Users,
  User,
  MessageSquare,
  Mail,
  Heart,
  Gift,
  Settings,
  LogOut,
  X,
} from 'lucide-react';
import { useAdminAuth } from '../hooks/useAdminAuth';
import { SIDEBAR_MENU } from '../utils/constants';
import { lockBodyScroll } from '../../utils/bodyScrollLock';

/**
 * Sidebar Component
 * Navigation menu for admin panel
 */
export function Sidebar({ isOpen, isMobile, isCollapsed, onClose }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut } = useAdminAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const sidebarRef = useRef(null);
  const isCompact = isMobile ? !isOpen : isCollapsed;

  // Map icon names to actual icon components
  const iconMap = {
    LayoutDashboard,
    Calendar,
    BookOpen,
    Users,
    User,
    MessageSquare,
    Mail,
    Heart,
    Gift,
    Settings,
  };

  const isActive = (path) => (
    path === '/admin'
      ? location.pathname === path
      : location.pathname === path || location.pathname.startsWith(`${path}/`)
  );

  useEffect(() => {
    if (!isMobile || !isOpen) return undefined;

    const releaseScrollLock = lockBodyScroll();
    const focusableElements = () => sidebarRef.current?.querySelectorAll(
      'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
    ) ?? [];

    const focusDrawer = (last = false) => {
      const elements = focusableElements();
      const target = last ? elements[elements.length - 1] : elements[0];
      (target ?? sidebarRef.current)?.focus();
    };

    focusDrawer();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== 'Tab') return;

      const elements = focusableElements();
      if (elements.length === 0) {
        event.preventDefault();
        sidebarRef.current?.focus();
        return;
      }

      const firstElement = elements[0];
      const lastElement = elements[elements.length - 1];
      if (!sidebarRef.current?.contains(document.activeElement)) {
        event.preventDefault();
        focusDrawer(event.shiftKey);
      } else if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    const handleFocusIn = (event) => {
      if (!sidebarRef.current?.contains(event.target)) focusDrawer();
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('focusin', handleFocusIn);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('focusin', handleFocusIn);
      releaseScrollLock();
    };
  }, [isMobile, isOpen, onClose]);

  const handleLogout = async () => {
    setIsSigningOut(true);
    const { error } = await signOut();
    if (!error) {
      navigate('/admin/login', { replace: true });
    }
    setIsSigningOut(false);
  };

  return (
    <>
      {/* Overlay for the mobile modal drawer */}
      {isOpen && (
        <div
          className="admin-sidebar-backdrop fixed inset-0 bg-black/50 lg:hidden z-40"
          aria-hidden="true"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        ref={sidebarRef}
        id="admin-sidebar"
        aria-label={isMobile && isOpen ? 'Admin navigation dialog' : 'Admin navigation'}
        aria-modal={isMobile && isOpen ? 'true' : undefined}
        role={isMobile && isOpen ? 'dialog' : undefined}
        tabIndex={isMobile && isOpen ? -1 : undefined}
        className={`left-0 top-0 h-screen flex flex-col flex-shrink-0
          bg-gray-900 text-white
          transition-[width] duration-200 ease-in-out ${
            isMobile
              ? isOpen
                ? 'fixed z-50 w-72'
                : 'relative w-16'
              : `relative ${isCollapsed ? 'w-20' : 'w-72'}`
          }`}
      >
        {/* Logo Section */}
        <div className={`flex items-center justify-between border-b border-gray-800 ${
          isCompact ? 'justify-center p-2' : 'p-4 sm:p-6'
        }`}>
          <div className={`flex min-w-0 items-center gap-3 ${isCompact ? 'justify-center' : ''}`}>
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-blue-600">
              <svg
                className="w-6 h-6"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M12 1C5.925 1 1 5.925 1 12s4.925 11 11 11 11-4.925 11-11S18.075 1 12 1m0 20c-4.956 0-9-4.044-9-9s4.044-9 9-9 9 4.044 9 9-4.044 9-9 9m3.5-9c.828 0 1.5-.672 1.5-1.5S16.328 8.5 15.5 8.5 14 9.172 14 10s.672 1.5 1.5 1.5m-7 0c.828 0 1.5-.672 1.5-1.5S9.828 8.5 9 8.5 7.5 9.172 7.5 10 8.172 11.5 9 11.5m3.5 6.5c2.33 0 4.31-1.46 5.15-3.5H6.35c.84 2.04 2.82 3.5 5.15 3.5z" />
              </svg>
            </div>
            <div className={isCompact ? 'sr-only' : ''}>
              <p className="font-bold text-sm">DAHI</p>
              <p className="text-xs text-gray-400">Admin</p>
            </div>
          </div>
          {isMobile && (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-gray-300 hover:bg-gray-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:hidden"
              aria-label="Close navigation drawer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Navigation Menu */}
        <nav className={`flex-1 overflow-y-auto ${
          isCompact ? 'space-y-2 p-2' : 'space-y-2 p-4'
        }`} aria-label="Admin navigation">
          <div className="space-y-2">
            {SIDEBAR_MENU.map((item) => {
              const Icon = iconMap[item.icon];
              return (
                <NavLink
                  key={item.id}
                  to={item.path}
                  end={item.path === '/admin'}
                  onClick={onClose}
                  title={isCompact ? item.label : undefined}
                  aria-label={isCompact ? item.label : undefined}
                  className={`w-full min-h-[48px] flex items-center gap-3 rounded-lg transition ${
                    isCompact ? 'justify-center px-2 py-3' : 'px-4 py-3'
                  } ${
                    isActive(item.path)
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-300 hover:bg-gray-800'
                  }`}
                >
                  {Icon && <Icon className="w-5 h-5 flex-shrink-0" aria-hidden="true" />}
                  <span className={`text-sm font-medium whitespace-nowrap truncate flex-1 ${isCompact ? 'sr-only' : ''}`}>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>

        {/* Logout Section */}
        <div className={`border-t border-gray-800 ${isCompact ? 'p-2' : 'p-4'}`}>
          <button
            onClick={handleLogout}
            disabled={isSigningOut}
            title={isCompact ? 'Sign Out' : undefined}
            aria-label={isCompact ? 'Sign Out' : undefined}
            className={`w-full flex items-center gap-3 rounded-lg py-3 text-gray-300 hover:bg-gray-800 transition disabled:opacity-50 disabled:cursor-not-allowed ${
              isCompact ? 'justify-center px-2' : 'px-4'
            }`}
          >
            <LogOut className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
            <span className={`text-sm font-medium ${isCompact ? 'sr-only' : ''}`}>
              {isSigningOut ? 'Signing out...' : 'Sign Out'}
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}
