import { useMutation } from '@tanstack/react-query'
import { Alert, Button, Spinner } from 'react-bootstrap'
import ErrorAlert from '@/shared/components/ErrorAlert'
import ReportPreview from '@/shared/components/report/ReportPreview'
import { saveFile } from '@/shared/lib/saveFile'
import { getReportFile } from '../api/reports.api'

const withExtension = (name, extension, fallback) => (name ? `${name}.${extension}` : fallback)

/**
 * The outcome of useReportPreview: waiting, no data, failed, or the preview with its exports.
 * Give it a `key` that follows the filters, so that an export error does not outlive them.
 * `name` replaces the file name the server suggests.
 */
export default function ReportResult({ preview, path, params, name }) {
  const excel = useMutation({
    mutationFn: () => getReportFile(path, params, 'excel'),
    onSuccess: (file) => saveFile(file.blob, withExtension(name, 'xlsx', file.fileName)),
  })

  if (preview.isFetching) {
    return (
      <div className="erp-table-state" role="status">
        <Spinner size="sm" aria-hidden="true" />
        <span>Preparing report…</span>
      </div>
    )
  }

  if (preview.error) {
    // 404 means that there is nothing to report, which is not a failure.
    if (preview.error.status === 404) {
      return (
        <Alert variant="info" className="m-3" role="status">
          {preview.error.messages.join(' ')}
        </Alert>
      )
    }

    return (
      <ErrorAlert messages={preview.error.messages} className="m-3">
        <Button variant="outline-danger" size="sm" className="mt-2" onClick={() => preview.refetch()}>
          Try again
        </Button>
      </ErrorAlert>
    )
  }

  if (!preview.data) return null

  return (
    <ReportPreview
      blob={preview.data.blob}
      fileName={withExtension(name, 'pdf', preview.data.fileName)}
      onExportExcel={() => excel.mutate()}
      isExporting={excel.isPending}
      exportError={excel.error}
    />
  )
}
