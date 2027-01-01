import { Button } from 'react-bootstrap'

/** Quick filter by status. The value "" means all. */
export default function StatusTabs({ statuses, value, onChange }) {
  return (
    <div className="erp-tabs" role="group" aria-label="Status">
      {['', ...statuses].map((status) => (
        <Button
          key={status}
          variant="link"
          className="erp-tab"
          aria-pressed={value === status}
          onClick={() => onChange(status)}
        >
          {status || 'All'}
        </Button>
      ))}
    </div>
  )
}
