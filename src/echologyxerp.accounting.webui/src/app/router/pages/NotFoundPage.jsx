import { Link } from 'react-router'
import MessagePage from './MessagePage'

export default function NotFoundPage() {
  return (
    <MessagePage title="Page not found" message="The address does not match any page.">
      <Link to="/">Back to dashboard</Link>
    </MessagePage>
  )
}
