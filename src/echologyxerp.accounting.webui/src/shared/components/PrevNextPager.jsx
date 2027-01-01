import { Button } from 'react-bootstrap'

/** Paging for a list whose server does not report how many rows there are. */
export default function PrevNextPager({ page, hasNext, onChange }) {
  if (page === 1 && !hasNext) return null

  return (
    <nav aria-label="Pages" className="d-flex align-items-center justify-content-end gap-2 mt-3">
      <Button variant="outline-secondary" size="sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Previous
      </Button>
      <span className="small">Page {page}</span>
      <Button variant="outline-secondary" size="sm" disabled={!hasNext} onClick={() => onChange(page + 1)}>
        Next
      </Button>
    </nav>
  )
}
