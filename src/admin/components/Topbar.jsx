import { useEffect, useRef, useState } from 'react';
import { Menu, Bell, ChevronDown, LogOut, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAdminAuth } from '../hooks/useAdminAuth';
import { useAdminProfile } from '../hooks/useAdminProfile';
import { useNavigate } from 'react-router-dom';

/**
 * Topbar Component
 * Top navigation with user profile and notifications
 */
export function Topbar({
  onSidebarToggle,
  onSidebarCollapse,
  sidebarOpen,
  sidebarCollapsed,
  menuButtonRef,
}) {
  const { user, signOut } = useAdminAuth();
  const { displayName, email } = useAdminProfile();
  const navigate = useNavigate();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const notificationRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setIsNotificationOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = async () => {
    setIsSigningOut(true);
    const { error } = await signOut();
    if (!error) {
      navigate('/admin/login', { replace: true });
    }
    setIsSigningOut(false);
  };

  return (
    <header className="bg-white border-b border-gray-200">
      <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4">
        <div className="flex items-center gap-2">
          <button
            ref={menuButtonRef}
            type="button"
            onClick={onSidebarToggle}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-700 shadow-sm transition hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 lg:hidden"
            aria-label={sidebarOpen ? 'Close admin navigation' : 'Open admin navigation'}
            aria-expanded={sidebarOpen}
            aria-controls="admin-sidebar"
            title={sidebarOpen ? 'Close navigation' : 'Open navigation'}
          >
            <Menu className="h-6 w-6" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onSidebarCollapse}
            className="hidden min-h-11 min-w-11 items-center justify-center rounded-lg text-gray-600 transition hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 lg:inline-flex"
            aria-label={sidebarCollapsed ? 'Expand admin sidebar' : 'Collapse admin sidebar'}
            aria-expanded={!sidebarCollapsed}
            aria-controls="admin-sidebar"
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed
              ? <ChevronRight className="h-5 w-5" aria-hidden="true" />
              : <ChevronLeft className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>

        {/* Spacer for desktop */}
        <div className="hidden lg:block flex-1" />

        {/* Right Section - Notifications & Profile */}
        <div className="flex items-center gap-4">
          {/* Notifications */}
          <div className="relative" ref={notificationRef}>
            <button
              onClick={() => setIsNotificationOpen((prev) => !prev)}
              className="relative p-2 hover:bg-gray-100 rounded-lg transition"
              aria-label="Notifications"
              aria-haspopup="menu"
              aria-expanded={isNotificationOpen}
            >
              <Bell className="w-5 h-5 text-gray-600" />
            </button>

            {isNotificationOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-lg shadow-lg border border-gray-200 z-50" role="menu" aria-label="Notifications">
                <div className="px-4 py-3 border-b border-gray-200">
                  <p className="text-sm font-semibold text-gray-900">Notifications</p>
                </div>
                <div className="px-4 py-4">
                  <p className="text-sm text-gray-600">You're all caught up.</p>
                </div>
                <div className="border-t border-gray-200 p-2">
                  <button
                    onClick={() => {
                      setIsNotificationOpen(false);
                      navigate('/admin/messages');
                    }}
                    className="w-full text-left px-3 py-2 text-sm text-blue-700 hover:bg-blue-50 rounded-md transition"
                  >
                    View Messages
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Profile Menu */}
          <div className="relative">
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex items-center gap-3 px-3 py-2 hover:bg-gray-100 rounded-lg transition"
            >
              {/* Avatar */}
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                {user?.email?.[0]?.toUpperCase() || 'A'}
              </div>

              {/* Name & Dropdown */}
              <div className="hidden sm:flex items-center gap-2">
                <div className="text-left">
                  <p className="text-sm font-medium text-gray-900">
                    {displayName}
                  </p>
                  <p className="text-xs text-gray-500">{email || user?.email}</p>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-gray-600 transition ${
                    isProfileOpen ? 'rotate-180' : ''
                  }`}
                />
              </div>
            </button>

            {/* Dropdown Menu */}
            {isProfileOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                {/* Profile Info */}
                <div className="px-4 py-3 border-b border-gray-200 sm:hidden">
                  <p className="text-sm font-medium text-gray-900">
                    {displayName}
                  </p>
                  <p className="text-xs text-gray-500">{email || user?.email}</p>
                </div>

                {/* Menu Items */}
                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    navigate('/admin/profile');
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition"
                >
                  Profile
                </button>

                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    navigate('/admin/settings');
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition"
                >
                  Settings
                </button>

                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    navigate('/admin/preferences');
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition"
                >
                  Preferences
                </button>

                {/* Divider */}
                <div className="border-t border-gray-200" />

                {/* Logout */}
                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    handleLogout();
                  }}
                  disabled={isSigningOut}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition disabled:opacity-50"
                >
                  <LogOut className="w-4 h-4" />
                  {isSigningOut ? 'Signing out...' : 'Sign Out'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
