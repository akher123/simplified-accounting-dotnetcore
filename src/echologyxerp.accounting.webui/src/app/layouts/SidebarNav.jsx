import { useId, useState } from 'react'
import { NavLink, useLocation } from 'react-router'

export default function SidebarNav({ sections, openGroups, onToggleGroup, onNavigate, label }) {
  const { pathname } = useLocation()
  const idPrefix = useId()
  // The group holding the current page opens by itself, unless the user closes it on that page.
  const [closedOn, setClosedOn] = useState({})

  return (
    <nav className="erp-nav-wrap" aria-label={label}>
      <ul className="erp-nav-tree">
        <li className="erp-nav-tree-item">
          <NavLink to="/" end className="erp-nav-link" onClick={onNavigate}>
            Dashboard
          </NavLink>
        </li>

        {sections.map((section) => {
          const holdsCurrentPage = section.items.some(
            (item) => pathname === item.path || pathname.startsWith(`${item.path}/`),
          )
          const expanded =
            (holdsCurrentPage && closedOn[section.id] !== pathname) ||
            (openGroups[section.id] ?? section.defaultExpanded)
          const listId = `${idPrefix}-${section.id}`

          const toggle = () => {
            onToggleGroup(section.id, !expanded)
            setClosedOn((current) => ({ ...current, [section.id]: expanded ? pathname : undefined }))
          }

          return (
            <li key={section.id} className={`erp-nav-group${expanded ? '' : ' erp-nav-group-collapsed'}`}>
              <button
                type="button"
                className="erp-nav-group-toggle"
                aria-expanded={expanded}
                aria-controls={listId}
                onClick={toggle}
              >
                <span className="erp-nav-group-label">{section.label}</span>
                <span className="erp-nav-chevron" aria-hidden="true" />
              </button>
              <ul className="erp-nav-group-items" id={listId}>
                {section.items.map((item) => (
                  <li key={item.id} className="erp-nav-tree-item">
                    <NavLink to={item.path} className="erp-nav-link" onClick={onNavigate}>
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
