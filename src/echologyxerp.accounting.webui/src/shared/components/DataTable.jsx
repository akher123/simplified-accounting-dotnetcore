import { Button, Spinner, Table } from 'react-bootstrap'
import ErrorAlert from './ErrorAlert'

/**
 * A table with its loading, error and empty states.
 * columns: [{ key, header, render?(row), className? }]. Without `render`, the cell shows row[key].
 */
export default function DataTable({ label, columns, rows, rowKey, isLoading, error, onRetry, emptyMessage }) {
  if (isLoading) {
    return (
      <div className="erp-table-state" role="status">
        <Spinner size="sm" aria-hidden="true" />
        <span>Loading…</span>
      </div>
    )
  }

  // With rows already on screen, a failed refresh only adds a warning above them.
  const errorAlert = error && (
    <ErrorAlert messages={error.messages ?? [error.message]}>
      {onRetry && (
        <Button variant="outline-danger" size="sm" className="mt-2" onClick={onRetry}>
          Try again
        </Button>
      )}
    </ErrorAlert>
  )

  if (!rows) return errorAlert ?? null

  return (
    <>
      {errorAlert}
      <Table responsive striped hover size="sm" className="align-middle mb-0" aria-label={label}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} scope="col" className={column.className}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[rowKey]}>
              {columns.map((column) => (
                <td key={column.key} className={column.className}>
                  {column.render ? column.render(row) : row[column.key]}
                </td>
              ))}
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="text-center text-muted py-3">
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </Table>
    </>
  )
}
