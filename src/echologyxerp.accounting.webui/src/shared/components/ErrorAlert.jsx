import { Alert } from 'react-bootstrap'

/** Shows the messages of a failed request. Renders nothing when there are none. */
export default function ErrorAlert({ messages = [], className, children }) {
  if (messages.length === 0) return null

  return (
    <Alert variant="danger" className={className}>
      {messages.map((message) => (
        <div key={message}>{message}</div>
      ))}
      {children}
    </Alert>
  )
}
