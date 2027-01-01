import { Link } from 'react-router'
import MessagePage from './MessagePage'

export default function ForbiddenPage() {
  return (
    <MessagePage title="Access denied" message="Your role does not have access to this page.">
      <Link to="/">Back to dashboard</Link>
    </MessagePage>
  )
}
