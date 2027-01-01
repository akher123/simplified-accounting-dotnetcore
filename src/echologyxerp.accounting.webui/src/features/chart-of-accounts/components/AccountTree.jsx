import { nodeKey, nodeLabel } from '../model/accountRules'
import './accountTree.css'

/** Nested lists with a button to open each branch and a button to select each account. */
export default function AccountTree({ nodes, isOpen, onToggle, selectedKey, onSelect }) {
  const renderList = (list, label) => (
    <ul className="erp-account-list" aria-label={label}>
      {list.map((node) => {
        const key = nodeKey(node)
        const hasChildren = node.items?.length > 0
        const open = hasChildren && isOpen(node)
        const isSelected = key === selectedKey

        return (
          <li key={key}>
            <div className="erp-account-row">
              {hasChildren ? (
                <button
                  type="button"
                  className="erp-account-toggle"
                  aria-expanded={open}
                  aria-label={`${open ? 'Collapse' : 'Expand'} ${nodeLabel(node)}`}
                  onClick={() => onToggle(node, !open)}
                >
                  <span aria-hidden="true">{open ? '▼' : '▶'}</span>
                </button>
              ) : (
                <span className="erp-account-toggle" aria-hidden="true" />
              )}
              <button
                type="button"
                className={`erp-account-label${isSelected ? ' is-selected' : ''}`}
                aria-current={isSelected || undefined}
                onClick={() => onSelect(key)}
              >
                {nodeLabel(node)}
              </button>
            </div>
            {open && renderList(node.items)}
          </li>
        )
      })}
    </ul>
  )

  return <div className="erp-account-tree">{renderList(nodes, 'Accounts')}</div>
}
