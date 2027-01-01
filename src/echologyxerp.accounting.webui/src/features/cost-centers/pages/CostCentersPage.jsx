import { useState } from 'react'
import { Alert, Button, Card, Tab, Tabs } from 'react-bootstrap'
import DataTable from '@/shared/components/DataTable'
import DeleteDialog from '@/shared/components/DeleteDialog'
import ErrorAlert from '@/shared/components/ErrorAlert'
import PageHeader from '@/shared/components/PageHeader'
import RowActions from '@/shared/components/RowActions'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import { deleteCostCenter, deleteCostCenterGroup } from '../api/costCenters.api'
import CostCenterFormModal from '../components/CostCenterFormModal'
import GroupFormModal from '../components/GroupFormModal'
import { costCenterKeys, useCostCenterGroups, useCostCenters } from '../model/useCostCenters'

export default function CostCentersPage() {
  useDocumentTitle('Cost centers')

  const centers = useCostCenters()
  const groups = useCostCenterGroups()
  const [tab, setTab] = useState('centers')
  // null when closed; { kind, row } when open.
  const [dialog, setDialog] = useState(null)
  const closeDialog = () => setDialog(null)
  const hasGroups = Boolean(groups.data?.length)

  const actionsColumn = (nameKey, formKind, deleteKind) => ({
    key: 'actions',
    header: 'Actions',
    className: 'text-nowrap text-end',
    render: (row) => (
      <RowActions
        name={row[nameKey]}
        onEdit={() => setDialog({ kind: formKind, row })}
        onDelete={() => setDialog({ kind: deleteKind, row })}
      />
    ),
  })

  const centerColumns = [
    { key: 'costCenterCode', header: 'Code' },
    { key: 'costCenterName', header: 'Name' },
    { key: 'groupName', header: 'Group' },
    { key: 'remarks', header: 'Remarks' },
    actionsColumn('costCenterName', 'center', 'delete-center'),
  ]

  const groupColumns = [
    { key: 'groupName', header: 'Group name' },
    { key: 'remarks', header: 'Remarks' },
    actionsColumn('groupName', 'group', 'delete-group'),
  ]

  return (
    <>
      <PageHeader
        kicker="Administration"
        title="Cost centers"
        lead="Manage cost centers and assign them to groups within each company."
        actions={
          tab === 'centers' ? (
            <Button disabled={!hasGroups} onClick={() => setDialog({ kind: 'center' })}>
              Add cost center
            </Button>
          ) : (
            <Button onClick={() => setDialog({ kind: 'group' })}>Add group</Button>
          )
        }
      />

      <Card>
        <Card.Body>
          <Tabs activeKey={tab} onSelect={setTab} unmountOnExit className="mb-3">
            <Tab eventKey="centers" title="Cost centers">
              {/* Without groups the form cannot be filled in, so say why the button is off. */}
              <ErrorAlert messages={groups.error?.messages} />
              {groups.data && !hasGroups && (
                <Alert variant="warning">No cost center group is available. Add a group first.</Alert>
              )}
              <DataTable
                label="Cost centers"
                columns={centerColumns}
                rows={centers.data}
                rowKey="costCenterId"
                isLoading={centers.isPending}
                error={centers.error}
                onRetry={centers.refetch}
                emptyMessage="No cost centers found."
              />
            </Tab>
            <Tab eventKey="groups" title="Groups">
              <DataTable
                label="Cost center groups"
                columns={groupColumns}
                rows={groups.data}
                rowKey="costCenterGroupId"
                isLoading={groups.isPending}
                error={groups.error}
                onRetry={groups.refetch}
                emptyMessage="No cost center groups found."
              />
            </Tab>
          </Tabs>
        </Card.Body>
      </Card>

      {dialog?.kind === 'center' && (
        <CostCenterFormModal costCenter={dialog.row} groups={groups.data ?? []} onClose={closeDialog} />
      )}
      {dialog?.kind === 'group' && <GroupFormModal group={dialog.row} onClose={closeDialog} />}
      {dialog?.kind === 'delete-center' && (
        <DeleteDialog
          title="Delete cost center"
          mutationFn={deleteCostCenter}
          queryKey={costCenterKeys.all}
          id={dialog.row.costCenterId}
          successMessage="Cost center deleted."
          onClose={closeDialog}
        >
          <p className="mb-0">
            Delete <strong>{dialog.row.costCenterName}</strong>? This cannot be undone.
          </p>
        </DeleteDialog>
      )}
      {dialog?.kind === 'delete-group' && (
        <DeleteDialog
          title="Delete group"
          mutationFn={deleteCostCenterGroup}
          queryKey={costCenterKeys.all}
          id={dialog.row.costCenterGroupId}
          successMessage="Group deleted."
          onClose={closeDialog}
        >
          <p className="mb-0">
            Delete <strong>{dialog.row.groupName}</strong>? This cannot be undone.
          </p>
        </DeleteDialog>
      )}
    </>
  )
}
