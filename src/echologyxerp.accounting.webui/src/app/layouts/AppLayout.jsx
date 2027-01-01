import { Suspense, useState } from 'react'
import { Offcanvas, Spinner } from 'react-bootstrap'
import { Outlet, useLocation, useMatches } from 'react-router'
import { useAuth } from '@/shared/auth'
import BrandName from '@/shared/components/BrandName'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import { useMediaQuery } from '@/shared/hooks/useMediaQuery'
import { usePersistentState } from '@/shared/hooks/usePersistentState'
import { getVisibleNavigation, holdsPath, navigation } from '../config/navigation'
import SidebarNav from './SidebarNav'
import Topbar from './Topbar'

const loading = (
  <div className="erp-table-state" role="status">
    <Spinner size="sm" aria-hidden="true" />
    <span>Loading…</span>
  </div>
)

export default function AppLayout() {
  const { user, signOut } = useAuth()
  const title = useMatches().at(-1)?.handle?.title
  useDocumentTitle(title)
  // Lets a menu section give its screens a look of their own.
  const { pathname } = useLocation()
  const tone = navigation.find((section) => holdsPath(section, pathname))?.tone

  const isDesktop = useMediaQuery('(min-width: 992px)')
  const [collapsed, setCollapsed] = usePersistentState('erp-sidebar-collapsed', false)
  const [openGroups, setOpenGroups] = usePersistentState('erp-nav-groups', {})
  const [drawerOpen, setDrawerOpen] = useState(false)
  const closeDrawer = () => setDrawerOpen(false)

  // The route guard redirects as soon as the session ends; render nothing in between.
  if (!user) return null

  const navProps = {
    sections: getVisibleNavigation(user),
    openGroups,
    onToggleGroup: (id, open) => setOpenGroups((current) => ({ ...current, [id]: open })),
  }

  return (
    <div className={`erp-app${collapsed ? ' erp-sidebar-collapsed' : ''}`}>
      <a className="visually-hidden-focusable erp-skip-link" href="#mainContent">
        Skip to content
      </a>

      {/* inert keeps a hidden sidebar out of the tab order. */}
      <aside id="erpSidebar" className="erp-sidebar d-none d-lg-flex" aria-label="Main navigation" inert={collapsed}>
        <div className="erp-brand">
          <p className="erp-brand-title">
            <BrandName />
          </p>
          <p className="erp-brand-subtitle">Accounts &amp; Finance</p>
        </div>
        <SidebarNav {...navProps} label="Sidebar" />
      </aside>

      <div className="erp-main">
        <Topbar
          title={title}
          sidebarExpanded={!collapsed}
          onToggleSidebar={() => setCollapsed((value) => !value)}
          onOpenDrawer={() => setDrawerOpen(true)}
          user={user}
          onSignOut={signOut}
        />
        <main
          className={`erp-content${tone ? ` erp-content--section erp-content--${tone}` : ''}`}
          id="mainContent"
          tabIndex={-1}
        >
          <Suspense fallback={loading}>
            <Outlet />
          </Suspense>
        </main>
        <footer className="erp-footer">
          &copy; {new Date().getFullYear()} EchoLogyx ERP &mdash; Accounts &amp; Finance
        </footer>
      </div>

      <Offcanvas
        show={drawerOpen && !isDesktop}
        onHide={closeDrawer}
        className="erp-sidebar-offcanvas"
        aria-labelledby="erpDrawerTitle"
      >
        <Offcanvas.Header closeButton>
          <Offcanvas.Title id="erpDrawerTitle">EchoLogyx ERP</Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body className="p-0">
          <SidebarNav {...navProps} label="Mobile sidebar" onNavigate={closeDrawer} />
        </Offcanvas.Body>
      </Offcanvas>
    </div>
  )
}
