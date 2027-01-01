import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button, Card, Form } from 'react-bootstrap'
import { useForm, useWatch } from 'react-hook-form'
import PageHeader from '@/shared/components/PageHeader'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import { useListSearch } from '@/shared/hooks/useListSearch'
import { useReportPreview } from '../model/useReportPreview'
import ReportResult from './ReportResult'

/**
 * A report page: filter panel on top, preview below. The shown filters are kept in the address bar,
 * so Back, reload and a shared link show the same report.
 *
 * `children` draws the filter fields from `{ register, control, errors }`.
 */
export default function ReportScreen({ title, lead, path, schema, defaults, toParams = (values) => values, children }) {
  useDocumentTitle(title)

  const [initial] = useState(defaults)
  const names = Object.keys(initial)
  const { values: shown, show } = useListSearch(names)
  const requested = names.some((name) => shown[name])
  const parsed = requested ? schema.safeParse(shown) : null
  const params = parsed?.success ? toParams(parsed.data) : null
  const preview = useReportPreview(path, params)

  const {
    register,
    control,
    handleSubmit,
    getValues,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema), values: requested ? shown : initial })

  const current = useWatch({ control })
  const isOutdated = Boolean(params) && names.some((name) => String(current[name] ?? '') !== shown[name])

  // getValues, not the parsed values: the address bar holds the text of the fields.
  const submit = handleSubmit(() => {
    if (show(getValues())) preview.refetch()
  })

  const clear = () => {
    reset(initial)
    show({})
  }

  return (
    <div className="erp-doc">
      <PageHeader kicker="Reports" title={title} lead={lead} />

      <Card className="erp-card mb-3">
        <Card.Body>
          <Form className="row g-3 align-items-start" aria-label={`${title} filters`} noValidate onSubmit={submit}>
            {children({ register, control, errors })}
            <div className="col-12 col-md-auto erp-filter-actions">
              <Button type="submit" disabled={preview.isFetching}>
                Preview
              </Button>
              <Button variant="outline-secondary" className="ms-2" onClick={clear}>
                Reset
              </Button>
            </div>
          </Form>
          {isOutdated && (
            <p className="erp-notice-text mt-2 mb-0" role="status">
              The filters have changed. Press Preview to update the report.
            </p>
          )}
        </Card.Body>
      </Card>

      <Card className="erp-card overflow-hidden">
        {params ? (
          <ReportResult key={JSON.stringify(params)} preview={preview} path={path} params={params} />
        ) : (
          <p className="erp-empty">Choose the filters and press Preview.</p>
        )}
      </Card>
    </div>
  )
}
