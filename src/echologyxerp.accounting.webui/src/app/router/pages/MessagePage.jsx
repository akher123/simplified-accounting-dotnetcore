export default function MessagePage({ title, message, children }) {
  return (
    <div className="card">
      <div className="card-body">
        <h1 className="h5">{title}</h1>
        <p className="text-muted">{message}</p>
        {children}
      </div>
    </div>
  )
}
