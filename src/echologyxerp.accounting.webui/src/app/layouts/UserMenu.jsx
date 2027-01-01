import { useState } from 'react'
import { Dropdown } from 'react-bootstrap'
import { ChangePasswordDialog } from '@/features/auth'

function getInitials(displayName) {
  const parts = (displayName ?? '').trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts.at(-1)[0]).toUpperCase()
}

export default function UserMenu({ user, onSignOut }) {
  const initials = getInitials(user.displayName)
  const [isChangingPassword, setChangingPassword] = useState(false)

  return (
    <>
      <Dropdown align="end" className="erp-user-dropdown">
        <Dropdown.Toggle as="button" type="button" className="btn erp-user-btn" aria-label="Account menu">
          <span className="erp-user-initials" aria-hidden="true">
            {initials}
          </span>
          <span className="erp-user-summary d-none d-sm-flex">
            <span className="erp-user-name text-truncate">{user.displayName}</span>
            <span className="erp-user-meta text-truncate d-none d-md-block">{user.roleName}</span>
          </span>
        </Dropdown.Toggle>

        <Dropdown.Menu className="erp-user-menu shadow-sm">
          <div className="erp-user-menu-identity-inner">
            <span className="erp-user-initials erp-user-initials--menu" aria-hidden="true">
              {initials}
            </span>
            <div className="erp-user-menu-text">
              <span className="erp-user-menu-display">{user.displayName}</span>
              <span className="erp-user-menu-username">
                <span className="erp-user-menu-label">User name</span>
                {user.userName}
              </span>
              <span className="badge rounded-pill erp-role-badge erp-role-badge--menu mt-1">{user.roleName}</span>
            </div>
          </div>
          <Dropdown.Divider className="my-0" />
          <Dropdown.Item as="button" type="button" onClick={() => setChangingPassword(true)}>
            Change password
          </Dropdown.Item>
          <Dropdown.Item as="button" type="button" className="erp-signout-item" onClick={onSignOut}>
            Sign out
          </Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown>
      {isChangingPassword && <ChangePasswordDialog onClose={() => setChangingPassword(false)} />}
    </>
  )
}
