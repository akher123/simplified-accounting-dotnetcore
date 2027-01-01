import { useState } from 'react'
import { Alert, Card } from 'react-bootstrap'
import { Link } from 'react-router'
import { usePaymentModes } from '@/features/payment-modes'
import { useVoucherTypes } from '@/features/voucher-types'
import { useAuth } from '@/shared/auth'
import DataTable from '@/shared/components/DataTable'
import ErrorAlert from '@/shared/components/ErrorAlert'
import FormField from '@/shared/components/FormField'
import PageHeader from '@/shared/components/PageHeader'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import ModeChecklist from '../components/ModeChecklist'
import { useMappedModeIds, useMappings } from '../model/useMappings'

const COLUMNS = [
  { key: 'typeCode', header: 'Voucher code' },
  { key: 'typeName', header: 'Voucher type' },
  { key: 'modeCode', header: 'Mode code' },
  { key: 'modeName', header: 'Payment mode' },
]

export default function VoucherPaymentMappingPage() {
  useDocumentTitle('Voucher payment mapping')

  const canEdit = useAuth().can('masterSetup')
  const [voucherTypeId, setVoucherTypeId] = useState(0)
  const types = useVoucherTypes()
  const modes = usePaymentModes()
  const mappedIds = useMappedModeIds(voucherTypeId)
  const mappings = useMappings()

  const loadError = types.error ?? modes.error ?? mappedIds.error

  const renderModes = () => {
    if (loadError) return <ErrorAlert className="mb-0" messages={loadError.messages} />
    if (!voucherTypeId) {
      return (
        <Alert variant="info" className="mb-0">
          Select a voucher type to {canEdit ? 'configure' : 'see its'} payment modes.
        </Alert>
      )
    }
    if (modes.data && modes.data.length === 0) {
      return (
        <Alert variant="warning" className="mb-0">
          No payment modes exist for this company. Add modes on the <Link to="/payment-modes">Payment modes</Link> page
          first.
        </Alert>
      )
    }
    if (!modes.data || !mappedIds.data) {
      return (
        <p className="text-muted mb-0" role="status">
          Loading…
        </p>
      )
    }

    return (
      <>
        <p className="text-muted small">
          Checked payment modes are available when posting the selected voucher type for this company.{' '}
          <Link to="/payment-modes">{canEdit ? 'Manage payment modes' : 'View payment modes'}</Link>
        </p>
        <ModeChecklist
          key={voucherTypeId}
          voucherTypeId={voucherTypeId}
          modes={modes.data}
          initialIds={mappedIds.data}
          readOnly={!canEdit}
        />
      </>
    )
  }

  return (
    <>
      <PageHeader
        kicker="Master setup"
        title="Voucher payment mapping"
        lead="The payment modes allowed for each voucher type within a company."
      />

      <Card className="mb-3">
        <Card.Body>
          <FormField
            label="Voucher type"
            as="select"
            groupClassName="mb-3 col-md-6 col-lg-4"
            value={voucherTypeId || ''}
            onChange={(event) => setVoucherTypeId(Number(event.target.value))}
            disabled={!types.data}
          >
            <option value="">-- Select voucher type --</option>
            {types.data?.map((type) => (
              <option key={type.voucherTypeId} value={type.voucherTypeId}>
                {type.typeCode} – {type.typeName}
              </option>
            ))}
          </FormField>
          {renderModes()}
        </Card.Body>
      </Card>

      <Card>
        <Card.Body>
          <h2 className="h6 mb-3">Current mappings (this company)</h2>
          <DataTable
            label="Current mappings"
            columns={COLUMNS}
            rows={mappings.data}
            rowKey="voucherTypePaymentModeId"
            isLoading={mappings.isPending}
            error={mappings.error}
            onRetry={mappings.refetch}
            emptyMessage="No mappings defined for this company yet."
          />
        </Card.Body>
      </Card>
    </>
  )
}
