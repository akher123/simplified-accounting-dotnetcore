import { useState } from 'react'
import { Button, Card, Col, Form, Row, Spinner } from 'react-bootstrap'
import { useAuth } from '@/shared/auth'
import DeleteDialog from '@/shared/components/DeleteDialog'
import ErrorAlert from '@/shared/components/ErrorAlert'
import PageHeader from '@/shared/components/PageHeader'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import { deleteGlAccount } from '../api/chartOfAccounts.api'
import AccountEntryForm from '../components/AccountEntryForm'
import AccountTree from '../components/AccountTree'
import { filterTree, findPath, nodeKey, nodeLabel } from '../model/accountRules'
import { chartKeys, useAccountTree } from '../model/useChartOfAccounts'

export default function ChartOfAccountsPage() {
  useDocumentTitle('Chart of accounts')

  const canEdit = useAuth().can('masterSetup')
  const { data: tree = [], isPending, error, refetch } = useAccountTree()
  const [selectedKey, setSelectedKey] = useState(null)
  const [searchText, setSearchText] = useState('')
  // Branches the user opened or closed, by node key. Kept apart while searching, where all start open.
  const [openBranches, setOpenBranches] = useState({})
  const [openMatches, setOpenMatches] = useState({})
  const [nodeToDelete, setNodeToDelete] = useState(null)

  const isSearching = searchText.trim() !== ''
  const visibleNodes = filterTree(tree, searchText)
  // Looked up in the full tree, so it is current after a refresh and gone after a delete.
  const path = findPath(tree, selectedKey)
  const selected = path.at(-1) ?? null

  const isOpen = (node) =>
    isSearching ? (openMatches[nodeKey(node)] ?? true) : (openBranches[nodeKey(node)] ?? node.expanded)

  const toggle = (node, open) =>
    (isSearching ? setOpenMatches : setOpenBranches)((branches) => ({ ...branches, [nodeKey(node)]: open }))

  const search = (text) => {
    setSearchText(text)
    setOpenMatches({})
  }

  // So that the new account is in view once the tree has been read again.
  const openSelectedPath = () =>
    setOpenBranches((branches) => ({
      ...branches,
      ...Object.fromEntries(path.map((node) => [nodeKey(node), true])),
    }))

  const renderTree = () => {
    if (isPending) {
      return (
        <div className="erp-table-state">
          <Spinner size="sm" role="status" aria-label="Loading" />
          <span aria-hidden="true">Loading…</span>
        </div>
      )
    }

    if (error && tree.length === 0) {
      return (
        <ErrorAlert messages={error.messages}>
          <Button variant="outline-danger" size="sm" className="mt-2" onClick={() => refetch()}>
            Retry
          </Button>
        </ErrorAlert>
      )
    }

    if (visibleNodes.length === 0) {
      return (
        <p className="erp-table-state mb-0">
          {isSearching
            ? 'No accounts match your search.'
            : 'No accounts to display. Add category and class data in SQL.'}
        </p>
      )
    }

    return (
      <AccountTree
        nodes={visibleNodes}
        isOpen={isOpen}
        onToggle={toggle}
        selectedKey={selectedKey}
        onSelect={setSelectedKey}
      />
    )
  }

  return (
    <>
      <PageHeader
        kicker="Master setup"
        title="Chart of accounts"
        lead="Unilayer account hierarchy: main groups, map classes, and GL heads."
      />

      <Row className="g-3">
        <Col lg={7}>
          <Card>
            <Card.Header as="h2" className="h6 mb-0">
              Chart of accounts
            </Card.Header>
            <Card.Body>
              <Form.Control
                type="search"
                className="mb-2"
                placeholder="Search accounts"
                aria-label="Search accounts"
                value={searchText}
                onChange={(event) => search(event.target.value)}
              />
              {renderTree()}
            </Card.Body>
          </Card>
        </Col>

        <Col lg={5}>
          <Card>
            <Card.Header as="h2" className="h6 mb-0">
              {canEdit ? 'Account entry' : 'Account details'}
            </Card.Header>
            <Card.Body>
              <AccountEntryForm
                key={selected ? nodeKey(selected) : 'none'}
                node={selected}
                readOnly={!canEdit}
                onAdded={openSelectedPath}
                onDone={() => setSelectedKey(null)}
                onDelete={setNodeToDelete}
              />
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {nodeToDelete && (
        <DeleteDialog
          title="Delete GL account"
          mutationFn={deleteGlAccount}
          queryKey={chartKeys.all}
          id={nodeToDelete.recordId}
          successMessage="GL account deleted."
          onClose={() => setNodeToDelete(null)}
        >
          <p className="mb-0">
            Delete this GL account? <strong>{nodeLabel(nodeToDelete)}</strong>
          </p>
        </DeleteDialog>
      )}
    </>
  )
}
