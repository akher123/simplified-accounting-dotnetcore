import { Button } from 'react-bootstrap'

/** The buttons of a table row. `name` tells screen readers which row a button belongs to. */
export default function RowActions({ name, onEdit, onDelete }) {
  return (
    <>
      <Button variant="outline-secondary" size="sm" aria-label={`Edit ${name}`} onClick={onEdit}>
        Edit
      </Button>
      {onDelete && (
        <Button variant="outline-danger" size="sm" className="ms-1" aria-label={`Delete ${name}`} onClick={onDelete}>
          Delete
        </Button>
      )}
    </>
  )
}
