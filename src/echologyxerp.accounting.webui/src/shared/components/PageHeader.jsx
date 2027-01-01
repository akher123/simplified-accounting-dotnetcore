export default function PageHeader({ kicker, title, lead, actions }) {
  return (
    <header className="erp-page-header">
      <div>
        {kicker && <p className="erp-page-kicker">{kicker}</p>}
        <h1 className="erp-page-title">{title}</h1>
        {lead && <p className="erp-page-lead">{lead}</p>}
      </div>
      {actions && <div className="erp-page-actions">{actions}</div>}
    </header>
  )
}
