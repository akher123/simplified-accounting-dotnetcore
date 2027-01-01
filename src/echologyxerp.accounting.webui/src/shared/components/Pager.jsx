import { Button } from 'react-bootstrap'

/** Previous/next controls for a list the server pages. */
export default function Pager({ page, pageSize, total, onChange }) {
  if (total === 0) return null

  const pageCount = Math.ceil(total / pageSize)
  const first = (page - 1) * pageSize + 1
  const last = Math.min(page * pageSize, total)

  return (
    <nav aria-label="Pages" className="d-flex flex-wrap align-items-center justify-content-between gap-2 mt-3">
      <span className="small text-muted">
        {first}–{last} of {total}
      </span>
      <div className="d-flex align-items-center gap-2">
        <Button variant="outline-secondary" size="sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>
          Previous
        </Button>
        <span className="small">
          Page {page} of {pageCount}
        </span>
        <Button variant="outline-secondary" size="sm" disabled={page >= pageCount} onClick={() => onChange(page + 1)}>
          Next
        </Button>
      </div>
    </nav>
  )
}
