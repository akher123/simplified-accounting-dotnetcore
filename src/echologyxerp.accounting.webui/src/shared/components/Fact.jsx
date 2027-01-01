/** One labelled value. Put facts inside <dl className="erp-facts">. */
export default function Fact({ label, children, wide }) {
  return (
    <div className={wide ? 'erp-fact erp-fact-wide' : 'erp-fact'}>
      <dt>{label}</dt>
      <dd>{children || '—'}</dd>
    </div>
  )
}
