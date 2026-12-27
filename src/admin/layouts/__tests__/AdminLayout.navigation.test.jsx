import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import AdminLayout from '../AdminLayout';
import { SIDEBAR_MENU } from '../../utils/constants';

vi.mock('../../hooks/useAdminAuth', () => ({
  useAdminAuth: () => ({
    user: { email: 'admin@example.org' },
    signOut: vi.fn().mockResolvedValue({ error: null }),
  }),
}));

vi.mock('../../hooks/useAdminProfile', () => ({
  useAdminProfile: () => ({
    displayName: 'Admin',
    email: 'admin@example.org',
  }),
}));

function renderAdminLayout(initialPath = '/admin') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<h1>Dashboard page</h1>} />
          <Route path="events" element={<h1>Events page</h1>} />
          <Route path="events/:eventId" element={<h1>Event details page</h1>} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
}

describe('admin layout navigation', () => {
  let originalMatchMedia;
  let originalOverflow;

  beforeEach(() => {
    originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn((query) => ({
      matches: query === '(max-width: 1023px)' && window.innerWidth < 1024,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
    }));
    originalOverflow = document.body.style.overflow;
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
    document.body.style.overflow = originalOverflow;
  });

  it.each([360, 390, 430])('shows a labeled mobile menu control at %ipx', (width) => {
    window.innerWidth = width;
    renderAdminLayout();

    const menuButton = screen.getByRole('button', { name: 'Open admin navigation' });
    const sidebar = document.getElementById('admin-sidebar');
    expect(menuButton).toHaveClass('lg:hidden');
    expect(menuButton).toHaveAttribute('aria-controls', 'admin-sidebar');
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');
    expect(sidebar).toHaveClass('w-16');
    expect(sidebar).not.toHaveAttribute('aria-hidden');
    const navigation = within(screen.getByRole('navigation', { name: 'Admin navigation' }));
    expect(navigation.getAllByRole('link')).toHaveLength(SIDEBAR_MENU.length);
    SIDEBAR_MENU.forEach((item) => {
      expect(navigation.getByRole('link', { name: item.label }))
        .toHaveAttribute('title', item.label);
    });
    expect(screen.getByRole('heading', { name: 'Dashboard page' })).toBeInTheDocument();
  });

  it('keeps mobile icon-rail navigation visible and usable after route changes', async () => {
    window.innerWidth = 390;
    const user = userEvent.setup();
    renderAdminLayout();

    await user.click(screen.getByRole('link', { name: 'Events' }));

    expect(await screen.findByRole('heading', { name: 'Events page' })).toBeInTheDocument();
    expect(document.getElementById('admin-sidebar')).toHaveClass('w-16');
    expect(screen.queryByRole('dialog', { name: 'Admin navigation dialog' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Events' })).toHaveAttribute('aria-current', 'page');
  });

  it('opens the drawer and navigates to an existing admin route, then closes it', async () => {
    window.innerWidth = 390;
    const user = userEvent.setup();
    renderAdminLayout();

    await user.click(screen.getByRole('button', { name: 'Open admin navigation' }));

    const drawer = screen.getByRole('dialog', { name: 'Admin navigation dialog' });
    expect(drawer).toHaveAttribute('aria-modal', 'true');
    expect(drawer).not.toHaveAttribute('inert');
    expect(document.querySelector('main').parentElement).toHaveAttribute('inert');
    expect(document.querySelector('header').closest('[inert]')).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Notifications' }).closest('[inert]')).not.toBeNull();
    expect(document.body.style.overflow).toBe('hidden');

    await user.click(within(drawer).getByRole('link', { name: 'Events' }));

    expect(await screen.findByRole('heading', { name: 'Events page' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Open admin navigation' })).toHaveAttribute('aria-expanded', 'false');
    expect(document.body.style.overflow).toBe(originalOverflow);
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Open admin navigation' }));
    expect(document.getElementById('admin-sidebar')).toHaveClass('w-16');
    expect(screen.getByRole('link', { name: 'Events' })).toHaveAttribute('aria-current', 'page');
  });

  it('closes on Escape, restores trigger focus and releases the scroll lock', async () => {
    window.innerWidth = 390;
    document.body.style.overflow = 'scroll';
    const user = userEvent.setup();
    renderAdminLayout();
    const menuButton = screen.getByRole('button', { name: 'Open admin navigation' });

    await user.click(menuButton);
    expect(document.body.style.overflow).toBe('hidden');

    await user.keyboard('{Escape}');

    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Admin navigation dialog' })).not.toBeInTheDocument();
    });
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');
    expect(document.activeElement).toBe(menuButton);
    expect(document.body.style.overflow).toBe('scroll');
    expect(document.getElementById('admin-sidebar')).toHaveClass('w-16');
    expect(screen.getByRole('link', { name: 'Events' })).toBeInTheDocument();
  });

  it('traps forward and reverse Tab and redirects programmatic focus into the drawer', async () => {
    window.innerWidth = 390;
    const user = userEvent.setup();
    renderAdminLayout();
    await user.click(screen.getByRole('button', { name: 'Open admin navigation' }));

    const drawer = screen.getByRole('dialog', { name: 'Admin navigation dialog' });
    const focusable = drawer.querySelectorAll('button:not([disabled]), a[href]');
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    last.focus();
    await user.tab();
    expect(document.activeElement).toBe(first);

    first.focus();
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(last);

    fireEvent.focusIn(screen.getByRole('button', { name: 'Notifications' }));
    expect(drawer.contains(document.activeElement)).toBe(true);
    expect(document.activeElement).toBe(first);
  });

  it('keeps focus in the drawer when it has no focusable controls', async () => {
    window.innerWidth = 390;
    const user = userEvent.setup();
    renderAdminLayout();
    await user.click(screen.getByRole('button', { name: 'Open admin navigation' }));

    const drawer = screen.getByRole('dialog', { name: 'Admin navigation dialog' });
    drawer.querySelectorAll('button, a').forEach((element) => element.remove());
    fireEvent.focusIn(screen.getByRole('button', { name: 'Notifications' }));
    expect(document.activeElement).toBe(drawer);

    fireEvent.keyDown(drawer, { key: 'Tab' });
    expect(document.activeElement).toBe(drawer);
  });

  it('closes from the backdrop, restores trigger focus and releases the scroll lock', async () => {
    window.innerWidth = 390;
    document.body.style.overflow = 'scroll';
    const user = userEvent.setup();
    renderAdminLayout();
    const menuButton = screen.getByRole('button', { name: 'Open admin navigation' });

    await user.click(menuButton);
    fireEvent.click(document.querySelector('.admin-sidebar-backdrop'));

    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Admin navigation dialog' })).not.toBeInTheDocument();
    });
    expect(document.activeElement).toBe(menuButton);
    expect(document.body.style.overflow).toBe('scroll');
    expect(document.getElementById('admin-sidebar')).toHaveClass('w-16');
  });

  it('closes the drawer from its close control and restores scroll on unmount', async () => {
    window.innerWidth = 390;
    const user = userEvent.setup();
    const { unmount } = renderAdminLayout();
    const menuButton = screen.getByRole('button', { name: 'Open admin navigation' });

    await user.click(menuButton);
    await user.click(screen.getByRole('button', { name: 'Close navigation drawer' }));

    expect(document.body.style.overflow).toBe(originalOverflow);
    expect(document.activeElement).toBe(menuButton);

    await user.click(menuButton);
    unmount();
    expect(document.body.style.overflow).toBe(originalOverflow);
  });

  it('keeps desktop navigation visible and collapses it to accessible icon-only links', async () => {
    window.innerWidth = 1280;
    const user = userEvent.setup();
    renderAdminLayout('/admin/events/example-event');

    const sidebar = document.getElementById('admin-sidebar');
    expect(sidebar).toHaveClass('w-72');
    expect(sidebar).not.toHaveAttribute('aria-hidden');
    expect(document.querySelector('header').closest('[inert]')).toBeNull();
    expect(document.querySelector('main')).not.toHaveAttribute('inert');
    expect(screen.getByRole('button', { name: 'Open admin navigation' })).toHaveClass('lg:hidden');
    expect(screen.getByRole('button', { name: 'Collapse admin sidebar' })).toHaveClass('lg:inline-flex');
    expect(within(screen.getByRole('navigation', { name: 'Admin navigation' }))
      .getByRole('link', { name: 'Events' })).toHaveAttribute('href', '/admin/events');
    expect(SIDEBAR_MENU.map((item) => item.path)).toContain('/admin/volunteer-applications');

    await user.click(screen.getByRole('button', { name: 'Collapse admin sidebar' }));

    expect(sidebar).toHaveClass('w-20');
    const collapsedNavigation = within(screen.getByRole('navigation', { name: 'Admin navigation' }));
    expect(collapsedNavigation.getAllByRole('link')).toHaveLength(SIDEBAR_MENU.length);
    SIDEBAR_MENU.forEach((item) => {
      expect(collapsedNavigation.getByRole('link', { name: item.label }))
        .toHaveAttribute('title', item.label);
    });
    expect(collapsedNavigation.getByRole('link', { name: 'Events' }).querySelector('span'))
      .toHaveClass('sr-only');
    expect(sidebar).not.toHaveClass('-translate-x-full');

    await user.click(within(screen.getByRole('navigation', { name: 'Admin navigation' }))
      .getByRole('link', { name: 'Events' }));
    expect(await screen.findByRole('heading', { name: 'Events page' })).toBeInTheDocument();
    expect(sidebar).toHaveClass('w-20');
    expect(screen.getByRole('link', { name: 'Events' })).toHaveAttribute('aria-current', 'page');

    await user.click(screen.getByRole('button', { name: 'Expand admin sidebar' }));
    expect(sidebar).toHaveClass('w-72');
    expect(within(screen.getByRole('navigation', { name: 'Admin navigation' }))
      .getByRole('link', { name: 'Events' }).querySelector('span')).not.toHaveClass('sr-only');
  });
});
