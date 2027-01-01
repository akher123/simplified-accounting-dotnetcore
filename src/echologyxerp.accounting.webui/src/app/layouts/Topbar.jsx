import { Link, useLocation } from 'react-router'
import UserMenu from './UserMenu'

const menuIcon = (
  <span className="erp-menu-icon" aria-hidden="true">
    <span />
    <span />
    <span />
  </span>
)

export default function Topbar({ title, sidebarExpanded, onToggleSidebar, onOpenDrawer, user, onSignOut }) {
  const isHome = useLocation().pathname === '/'

  return (
    <header className="erp-topbar">
      <div className="erp-topbar-start">
        <button
          type="button"
          className="erp-menu-toggle d-inline-flex d-lg-none"
          onClick={onOpenDrawer}
          aria-label="Open navigation menu"
        >
          {menuIcon}
        </button>
        <button
          type="button"
          className="erp-menu-toggle d-none d-lg-inline-flex"
          onClick={onToggleSidebar}
          aria-controls="erpSidebar"
          aria-expanded={sidebarExpanded}
          aria-label="Toggle navigation menu"
        >
          {menuIcon}
        </button>
        <span className="erp-breadcrumb">
          {isHome ? (
            <strong>Dashboard</strong>
          ) : (
            <>
              <Link to="/">Dashboard</Link> / <strong>{title}</strong>
            </>
          )}
        </span>
      </div>
      <UserMenu user={user} onSignOut={onSignOut} />
    </header>
  )
}
