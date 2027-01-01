import { useEffect } from 'react'
import { useRouteError } from 'react-router'
import MessagePage from './MessagePage'

export default function RouteErrorPage() {
  const error = useRouteError()

  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="container py-5">
      <MessagePage title="Something went wrong" message="The page could not be shown.">
        <button type="button" className="btn btn-primary btn-sm" onClick={() => window.location.reload()}>
          Reload
        </button>
      </MessagePage>
    </div>
  )
}
