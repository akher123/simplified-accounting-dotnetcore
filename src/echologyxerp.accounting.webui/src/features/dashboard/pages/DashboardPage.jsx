import { Link } from 'react-router'
import './dashboard.css'

/** `sections` is the navigation the signed-in user may see, supplied by the app layer. */
export default function DashboardPage({ sections }) {
  return (
    <div className="erp-dashboard">
      <h1 className="visually-hidden">Dashboard</h1>

      {sections.map((section) => (
        <section
          key={section.id}
          className={`erp-dashboard-section erp-dashboard-section--${section.tone}`}
          aria-labelledby={`dashboard-${section.id}`}
        >
          <h2 id={`dashboard-${section.id}`} className="erp-dashboard-section-title">
            {section.label}
          </h2>
          <ul className="row g-3 list-unstyled mb-0">
            {section.items.map((item) => (
              <li key={item.id} className="col-sm-6 col-lg-4 col-xl-3">
                <Link to={item.path} className="erp-dash-tile">
                  <div className="card erp-dash-card">
                    <div className="card-body">
                      <span className="erp-dash-icon" aria-hidden="true">
                        {item.icon}
                      </span>
                      <h3 className="erp-dash-title">{item.tileTitle ?? item.label}</h3>
                      <p className="erp-dash-desc">{item.description}</p>
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
